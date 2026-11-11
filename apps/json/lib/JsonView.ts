import * as unicode from '@teaui/term'

import type {KeyEvent, MouseEvent, Viewport, ViewProps} from '@teaui/core'
import {
  View,
  Style,
  Point,
  Size,
  isMouseClicked,
  isMouseWheel,
} from '@teaui/core'

import {
  type JsonLine,
  type JsonNode,
  type PathSegment,
  buildTree,
  flatten,
  isCollapsible,
  jqCommand,
  jqFilter,
  nodesDeeperThan,
} from './model.js'

interface JsonViewProps {
  value: unknown
  /**
   * Nodes at this depth (and deeper) start out collapsed. The root is depth 0.
   * Default: everything is expanded.
   */
  depth?: number
  /** Called when a key/value is clicked (or Enter is pressed), or cleared. */
  onSelect?: (path: readonly PathSegment[] | undefined) => void
  /** Called when the user presses `q` (or Escape with no selection). */
  onExit?: () => void
}

export type Props = JsonViewProps & ViewProps

type SpanRole = 'toggle' | 'key' | 'value' | 'punct' | 'summary'

interface Span {
  text: string
  role: SpanRole
  x: number
  width: number
}

/**
 * Renders a JSON document as a collapsible tree, with a jq filter header that
 * reflects the selected key.
 *
 * Mouse: click ▾/▸ to fold, click a key (or value) to build a jq filter.
 * Keyboard: ↑↓ (j/k) move, ←→ (h/l) fold/unfold, space toggles, enter selects,
 * escape clears the selection, q exits.
 */
export class JsonView extends View {
  #value: unknown
  #root: JsonNode = buildTree(null)
  #collapsed = new Set<JsonNode>()
  #lines: JsonLine[] = []
  #cursor = 0
  #scrollY = 0
  #scrollToCursor = true
  #bodyHeight = 0
  #selected: JsonNode | undefined
  #selectedFilter: string | undefined
  #onSelect: JsonViewProps['onSelect']
  #onExit: JsonViewProps['onExit']

  constructor(props: Props) {
    super(props)
    this.#update(props)
  }

  update(props: Props) {
    this.#update(props)
    super.update(props)
  }

  #update({value, depth, onSelect, onExit}: JsonViewProps) {
    this.#onSelect = onSelect
    this.#onExit = onExit

    if (value === this.#value && this.#lines.length) {
      return
    }

    this.#value = value
    this.#root = buildTree(value)
    this.#collapsed = new Set(
      depth === undefined ? [] : nodesDeeperThan(this.#root, depth),
    )
    this.#selected = undefined
    this.#selectedFilter = undefined
    this.#cursor = 0
    this.#scrollY = 0
    this.#lines = flatten(this.#root, this.#collapsed)
    this.invalidateSize()
  }

  /** The path of the selected node, if any. */
  get selectedPath(): readonly PathSegment[] | undefined {
    return this.#selected?.path
  }

  /** The jq command for the selected node, e.g. `jq -r '.items[].id'`. */
  get jqCommand(): string | undefined {
    return this.#selected ? jqCommand(this.#selected.path) : undefined
  }

  naturalSize(available: Size): Size {
    return new Size(available.width, HEADER_HEIGHT + this.#lines.length)
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  #select(node: JsonNode | undefined) {
    this.#selected = node
    this.#selectedFilter = node ? jqFilter(node.path) : undefined
    this.#onSelect?.(node?.path)
    this.invalidateRender()
  }

  #setCollapsed(node: JsonNode, isCollapsed: boolean) {
    if (!isCollapsible(node) || this.#collapsed.has(node) === isCollapsed) {
      return
    }

    const cursorLine = this.#lines[this.#cursor]
    if (isCollapsed) {
      this.#collapsed.add(node)
    } else {
      this.#collapsed.delete(node)
    }
    this.#lines = flatten(this.#root, this.#collapsed)
    this.#cursor = cursorLine ? this.#indexOf(cursorLine) : 0
    this.invalidateSize()
  }

  /**
   * Finds where `line` ended up after folding: the same line, or the
   * collapsed line of its node, or the nearest visible ancestor.
   */
  #indexOf(line: JsonLine): number {
    let index = this.#lines.findIndex(
      other => other.node === line.node && other.type === line.type,
    )
    let node: JsonNode | undefined = line.node
    while (index === -1 && node) {
      const target = node
      index = this.#lines.findIndex(
        other => other.node === target && other.type !== 'close',
      )
      node = node.parent
    }
    return Math.max(0, index)
  }

  #moveCursor(index: number) {
    this.#cursor = clamp(index, 0, this.#lines.length - 1)
    this.#scrollToCursor = true
    this.invalidateRender()
  }

  #scrollBy(delta: number) {
    this.#scrollY = clamp(this.#scrollY + delta, 0, this.#maxScroll())
    this.invalidateRender()
  }

  #maxScroll() {
    return Math.max(0, this.#lines.length - this.#bodyHeight)
  }

  // ── Events ─────────────────────────────────────────────────────────────────

  receiveKey(event: KeyEvent) {
    const line = this.#lines[this.#cursor]
    if (!line) {
      return
    }
    const page = Math.max(1, this.#bodyHeight - 1)

    switch (event.char === 'G' ? 'G' : event.name) {
      case 'up':
      case 'k':
        return this.#moveCursor(this.#cursor - 1)
      case 'down':
      case 'j':
        return this.#moveCursor(this.#cursor + 1)
      case 'pageup':
        return this.#moveCursor(this.#cursor - page)
      case 'pagedown':
        return this.#moveCursor(this.#cursor + page)
      case 'home':
      case 'g':
        return this.#moveCursor(0)
      case 'end':
      case 'G':
        return this.#moveCursor(this.#lines.length - 1)
      case 'left':
      case 'h':
        if (line.type === 'open') {
          this.#setCollapsed(line.node, true)
          this.#scrollToCursor = true
        } else if (line.type === 'close') {
          this.#moveCursor(this.#indexOf({type: 'open', node: line.node}))
        } else if (line.node.parent) {
          this.#moveCursor(
            this.#indexOf({type: 'open', node: line.node.parent}),
          )
        }
        return
      case 'right':
      case 'l':
        if (line.type === 'collapsed') {
          this.#setCollapsed(line.node, false)
          this.#scrollToCursor = true
        } else if (line.type === 'open') {
          this.#moveCursor(this.#cursor + 1)
        }
        return
      case 'space':
        if (line.type !== 'value') {
          this.#setCollapsed(line.node, line.type === 'open')
          this.#cursor = this.#indexOf({type: 'open', node: line.node})
          this.#scrollToCursor = true
        }
        return
      case 'return':
        return this.#select(line.node)
      case 'escape':
        if (this.#selected) {
          return this.#select(undefined)
        }
        return this.#onExit?.()
      case 'q':
        return this.#onExit?.()
    }
  }

  receiveMouse(event: MouseEvent) {
    if (isMouseWheel(event)) {
      if (event.name === 'mouse.wheel.up') {
        this.#scrollBy(-WHEEL_LINES)
      } else if (event.name === 'mouse.wheel.down') {
        this.#scrollBy(WHEEL_LINES)
      }
      return
    }

    if (!isMouseClicked(event)) {
      return
    }

    const row = event.position.y - HEADER_HEIGHT
    const index = this.#scrollY + row
    const line = this.#lines[index]
    if (row < 0 || !line) {
      return
    }

    const span = this.#spans(line).find(
      span =>
        event.position.x >= span.x && event.position.x < span.x + span.width,
    )
    if (span?.role === 'toggle') {
      this.#cursor = index
      this.#setCollapsed(line.node, line.type === 'open')
    } else {
      this.#cursor = index
      this.#select(line.node)
    }
  }

  // ── Rendering ──────────────────────────────────────────────────────────────

  render(viewport: Viewport) {
    viewport.registerFocus({isDefault: true})
    if (viewport.isEmpty) {
      return
    }

    viewport.registerMouse(['mouse.button.left', 'mouse.wheel'])

    const {width, height} = viewport.contentSize
    this.#bodyHeight = Math.max(0, height - HEADER_HEIGHT)
    this.#cursor = clamp(this.#cursor, 0, this.#lines.length - 1)
    if (this.#scrollToCursor) {
      if (this.#cursor < this.#scrollY) {
        this.#scrollY = this.#cursor
      } else if (this.#cursor >= this.#scrollY + this.#bodyHeight) {
        this.#scrollY = this.#cursor - this.#bodyHeight + 1
      }
      this.#scrollToCursor = false
    }
    this.#scrollY = clamp(this.#scrollY, 0, this.#maxScroll())

    this.#renderHeader(viewport, width)

    for (let row = 0; row < this.#bodyHeight; row++) {
      const index = this.#scrollY + row
      const line = this.#lines[index]
      if (!line) {
        break
      }
      this.#renderLine(viewport, line, HEADER_HEIGHT + row, width, {
        isCursor: index === this.#cursor,
      })
    }
  }

  #renderHeader(viewport: Viewport, width: number) {
    let x = 0
    const write = (text: string, style: Style) => {
      viewport.write(text, new Point(x, 0), style)
      x += unicode.lineWidth(text)
    }

    if (this.#selected) {
      write(JQ_PREFIX, this.#headerCommandStyle())
      write(
        jqCommand(this.#selected.path).slice(JQ_PREFIX.length),
        this.#headerFilterStyle(),
      )
      write(SELECTED_HINT, this.#hintStyle())
    } else {
      write(EMPTY_HINT, this.#hintStyle())
    }

    if (x > width) {
      viewport.write(ELLIPSIS, new Point(width - 1, 0), this.#hintStyle())
    }
  }

  #renderLine(
    viewport: Viewport,
    line: JsonLine,
    y: number,
    width: number,
    {isCursor}: {isCursor: boolean},
  ) {
    const background = isCursor ? this.#cursorStyle() : Style.NONE
    if (isCursor) {
      viewport.write(' '.repeat(width), new Point(0, y), background)
    }

    const isMatch =
      this.#selectedFilter !== undefined &&
      jqFilter(line.node.path) === this.#selectedFilter
    const spans = this.#spans(line)
    for (const span of spans) {
      const style = this.#spanStyle(span, line, isMatch).merge(background)
      viewport.write(span.text, new Point(span.x, y), style)
    }

    const last = spans[spans.length - 1]
    if (last && last.x + last.width > width) {
      viewport.write(
        ELLIPSIS,
        new Point(width - 1, y),
        this.#hintStyle().merge(background),
      )
    }
  }

  #spans(line: JsonLine): Span[] {
    const {node, type} = line
    const spans: Span[] = []
    let x = node.depth * INDENT
    const add = (text: string, role: SpanRole) => {
      const width = unicode.lineWidth(text)
      spans.push({text, role, x, width})
      x += width
    }

    if (type === 'open') {
      add(EXPANDED, 'toggle')
    } else if (type === 'collapsed') {
      add(COLLAPSED, 'toggle')
    } else {
      x += TOGGLE_WIDTH
    }

    if (type !== 'close' && node.parent?.kind === 'object') {
      add(JSON.stringify(node.key), 'key')
      add(KEY_SEPARATOR, 'punct')
    }

    const [open, close] = node.kind === 'array' ? ['[', ']'] : ['{', '}']
    if (type === 'open') {
      add(open, 'punct')
    } else if (type === 'close') {
      add(close, 'punct')
    } else if (type === 'collapsed') {
      add(open, 'punct')
      add(summary(node), 'summary')
      add(close, 'punct')
    } else if (node.kind === 'value') {
      add(JSON.stringify(node.value) ?? 'null', 'value')
    } else {
      add(open + close, 'punct')
    }

    if (type !== 'open' && !node.isLast) {
      add(',', 'punct')
    }

    return spans
  }

  #spanStyle(span: Span, line: JsonLine, isMatch: boolean): Style {
    switch (span.role) {
      case 'toggle':
        return this.#toggleStyle()
      case 'summary':
        return this.#hintStyle()
      case 'key':
        return isMatch ? this.#matchStyle(this.#keyStyle()) : this.#keyStyle()
      case 'value': {
        const style = this.#valueStyle(line.node.value)
        // array items have no key, so highlight the value instead
        return isMatch && line.node.parent?.kind !== 'object'
          ? this.#matchStyle(style)
          : style
      }
      case 'punct':
        return isMatch &&
          line.type !== 'close' &&
          line.node.parent?.kind !== 'object'
          ? this.#matchStyle(Style.NONE)
          : Style.NONE
    }
  }

  #keyStyle(): Style {
    return new Style({foreground: 'blue'})
  }

  #matchStyle(style: Style): Style {
    return style.merge({bold: true, underline: true})
  }

  #valueStyle(value: unknown): Style {
    if (typeof value === 'string') {
      return new Style({foreground: 'green'})
    } else if (typeof value === 'number') {
      return new Style({foreground: 'yellow'})
    } else if (typeof value === 'boolean') {
      return new Style({foreground: 'magenta'})
    }
    return new Style({foreground: 'gray'})
  }

  #toggleStyle(): Style {
    return new Style({foreground: 'cyan'})
  }

  #cursorStyle(): Style {
    return new Style({background: 'gray'})
  }

  #hintStyle(): Style {
    return new Style({dim: true})
  }

  #headerCommandStyle(): Style {
    return new Style({bold: true})
  }

  #headerFilterStyle(): Style {
    return new Style({bold: true, foreground: 'cyan'})
  }
}

function summary(node: JsonNode): string {
  const count = node.children.length
  const noun =
    node.kind === 'array'
      ? count === 1
        ? 'item'
        : 'items'
      : count === 1
        ? 'key'
        : 'keys'
  return `${ELLIPSIS} ${count} ${noun}`
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

const HEADER_HEIGHT = 1
const INDENT = 2
const TOGGLE_WIDTH = 2
const WHEEL_LINES = 3
const EXPANDED = '▾ '
const COLLAPSED = '▸ '
const KEY_SEPARATOR = ': '
const ELLIPSIS = '…'
const JQ_PREFIX = 'jq -r '
const EMPTY_HINT =
  'click a key to build a jq filter · ↑↓ move · ←→ fold · ⏎ select · q quit'
const SELECTED_HINT = '  esc clear · q quit'
