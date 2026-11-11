/**
 * A key in an object (`string`) or an index in an array (`number`).
 */
export type PathSegment = string | number

export type JsonKind = 'object' | 'array' | 'value'

/**
 * One value in the parsed JSON document. Objects and arrays have `children`;
 * primitives (string, number, boolean, null) are `'value'` nodes.
 */
export interface JsonNode {
  readonly kind: JsonKind
  /** The key (object) or index (array) of this node in its parent. */
  readonly key: PathSegment | undefined
  readonly path: readonly PathSegment[]
  readonly depth: number
  readonly isLast: boolean
  /** The primitive value, only meaningful when `kind === 'value'`. */
  readonly value: unknown
  readonly children: readonly JsonNode[]
  readonly parent: JsonNode | undefined
}

/**
 * - `open`: the first line of an expanded, non-empty object/array (`"key": {`)
 * - `close`: the last line of an expanded object/array (`},`)
 * - `collapsed`: a folded object/array (`"key": {… 3 keys},`)
 * - `value`: a primitive or an empty object/array (`"key": "value",`)
 */
export type JsonLineType = 'open' | 'close' | 'collapsed' | 'value'

export interface JsonLine {
  readonly type: JsonLineType
  readonly node: JsonNode
}

export function buildTree(value: unknown): JsonNode {
  return buildNode(value, undefined, undefined, [], true)
}

function buildNode(
  value: unknown,
  parent: JsonNode | undefined,
  key: PathSegment | undefined,
  path: PathSegment[],
  isLast: boolean,
): JsonNode {
  const kind: JsonKind = Array.isArray(value)
    ? 'array'
    : value !== null && typeof value === 'object'
      ? 'object'
      : 'value'
  const children: JsonNode[] = []
  const node: JsonNode = {
    kind,
    key,
    path,
    depth: path.length,
    isLast,
    value: kind === 'value' ? value : undefined,
    children,
    parent,
  }

  if (kind === 'array') {
    const items = value as unknown[]
    items.forEach((item, index) => {
      children.push(
        buildNode(
          item,
          node,
          index,
          [...path, index],
          index === items.length - 1,
        ),
      )
    })
  } else if (kind === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    entries.forEach(([childKey, item], index) => {
      children.push(
        buildNode(
          item,
          node,
          childKey,
          [...path, childKey],
          index === entries.length - 1,
        ),
      )
    })
  }

  return node
}

/**
 * Whether the node can be folded (non-empty object or array).
 */
export function isCollapsible(node: JsonNode): boolean {
  return node.kind !== 'value' && node.children.length > 0
}

/**
 * Converts the tree into the visible lines, skipping the children of any node
 * in `collapsed`.
 */
export function flatten(
  root: JsonNode,
  collapsed: ReadonlySet<JsonNode>,
): JsonLine[] {
  const lines: JsonLine[] = []
  const visit = (node: JsonNode) => {
    if (!isCollapsible(node)) {
      lines.push({type: 'value', node})
    } else if (collapsed.has(node)) {
      lines.push({type: 'collapsed', node})
    } else {
      lines.push({type: 'open', node})
      for (const child of node.children) {
        visit(child)
      }
      lines.push({type: 'close', node})
    }
  }
  visit(root)
  return lines
}

/**
 * All collapsible nodes deeper than `depth` (root is depth 0). Used to start
 * with a partially folded document.
 */
export function nodesDeeperThan(root: JsonNode, depth: number): JsonNode[] {
  const nodes: JsonNode[] = []
  const visit = (node: JsonNode) => {
    if (!isCollapsible(node)) {
      return
    }
    if (node.depth >= depth) {
      nodes.push(node)
    }
    node.children.forEach(visit)
  }
  visit(root)
  return nodes
}

/**
 * Formats a path as a jq filter. Array indices become `[]` so that the filter
 * selects the same field across every element of the array, e.g.
 * `['sections', 'note', 0, 'id']` → `.sections.note[].id`.
 */
export function jqFilter(path: readonly PathSegment[]): string {
  if (path.length === 0) {
    return '.'
  }

  let filter = ''
  for (const segment of path) {
    if (typeof segment === 'number') {
      filter += filter === '' ? '.[]' : '[]'
    } else if (IDENTIFIER.test(segment)) {
      filter += `.${segment}`
    } else {
      filter += `.${JSON.stringify(segment)}`
    }
  }
  return filter
}

/**
 * The full shell command, e.g. `jq -r '.sections.note[].id'`.
 */
export function jqCommand(path: readonly PathSegment[]): string {
  return `jq -r ${shellQuote(jqFilter(path))}`
}

export function shellQuote(text: string): string {
  return `'${text.replaceAll("'", `'\\''`)}'`
}

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/
