import {
  type AlignmentPoint,
  createAlignment,
  Point,
  Rect,
  Size,
  Style,
} from '@teaui/core'

/**
 * Elm sends plain JSON. Values that TeaUI needs as objects (Style, Date,
 * Point, alignment points) arrive tagged with `$teaui`, and are turned into
 * those objects here. Handler arguments go the other way through
 * `toJSONSafe`.
 */

export const TAG = '$teaui'

export interface ValueContext {
  /** Alignment points by name, shared by every view in one program. */
  alignment(name: string): AlignmentPoint
}

export function createValueContext(): ValueContext {
  const points = new Map<string, AlignmentPoint>()
  return {
    alignment(name) {
      let point = points.get(name)
      if (!point) {
        point = createAlignment(name)
        points.set(name, point)
      }
      return point
    },
  }
}

export function decodeProps(
  props: Record<string, unknown> | undefined,
  context: ValueContext,
): Record<string, unknown> {
  const decoded: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props ?? {})) {
    decoded[key] = decodeValue(value, context)
  }
  return decoded
}

export function decodeValue(value: unknown, context: ValueContext): unknown {
  if (typeof value === 'string') {
    return sanitizeText(value)
  }

  if (Array.isArray(value)) {
    return value.map(item => decodeValue(item, context))
  }

  if (value === null || typeof value !== 'object') {
    return value
  }

  const object = value as Record<string, unknown>
  switch (object[TAG]) {
    case 'style':
      return decodeStyle(object)
    case 'date':
      return new Date(Number(object.ms))
    case 'xy':
      return new Point(Number(object.x), Number(object.y))
    case 'size':
      return new Size(Number(object.width), Number(object.height))
    case 'alignment':
      return context.alignment(String(object.name))
    case 'coordinate': {
      const point = context.alignment(String(object.name))
      const coordinate = object.axis === 'y' ? point.y : point.x
      return coordinate.plus(Number(object.offset ?? 0))
    }
    case undefined:
      break
    default:
      throw new Error(`Unknown $teaui value: ${String(object[TAG])}`)
  }

  const decoded: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(object)) {
    decoded[key] = decodeValue(item, context)
  }
  return decoded
}

const STYLE_FLAGS = [
  'bold',
  'dim',
  'italic',
  'strikeout',
  'underline',
  'inverse',
  'blink',
  'invisible',
] as const

export function decodeStyle(object: Record<string, unknown>): Style {
  const props: ConstructorParameters<typeof Style>[0] = {}
  for (const flag of STYLE_FLAGS) {
    if (typeof object[flag] === 'boolean') {
      props[flag] = object[flag]
    }
  }
  if (object.foreground !== undefined) {
    props.foreground = object.foreground as Style['foreground']
  }
  if (object.background !== undefined) {
    props.background = object.background as Style['background']
  }
  if (typeof object.link === 'string') {
    props.link = sanitizeText(object.link)
  }
  return new Style(props)
}

export interface Span {
  text: string
  style?: Record<string, unknown>
}

/**
 * Joins styled spans into one string with SGR codes, which core `Text`
 * renders. This is the only place SGR enters a text prop: plain strings from
 * Elm are sanitized first.
 */
export function spansToText(spans: readonly Span[]): string {
  return spans
    .map(span => {
      const text = sanitizeText(span.text)
      if (!span.style) {
        return text
      }
      return decodeStyle(span.style).toSGR(Style.NONE, text)
    })
    .join('')
}

// C0 controls except tab and newline, DEL, and the 8-bit CSI.
const CONTROL_CHARS = /[\x00-\x08\x0b-\x1f\x7f\x9b]/g

/**
 * Removes terminal control characters, so that text from Elm cannot move the
 * cursor or restyle the terminal.
 */
export function sanitizeText(text: string): string {
  return text.replace(CONTROL_CHARS, '')
}

const MAX_DEPTH = 6

/**
 * Converts handler arguments to values that can be sent through a port: Dates
 * become milliseconds, Sets become arrays, Points and Sizes become records.
 * Other class instances (views, the mouse handler's System) and functions
 * become null.
 */
export function toJSONSafe(value: unknown): unknown {
  return toJSONSafeHelp(value, 0, new WeakSet())
}

function toJSONSafeHelp(
  value: unknown,
  depth: number,
  seen: WeakSet<object>,
): unknown {
  if (value === undefined || typeof value === 'function') {
    return null
  }
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      return null
    }
    if (typeof value === 'bigint') {
      return Number(value)
    }
    if (typeof value === 'symbol') {
      return null
    }
    return value
  }
  if (value instanceof Date) {
    return value.getTime()
  }
  if (depth >= MAX_DEPTH || seen.has(value) || !isSerializable(value)) {
    return null
  }

  seen.add(value)
  try {
    if (Array.isArray(value) || value instanceof Set) {
      return [...value].map(item => toJSONSafeHelp(item, depth + 1, seen))
    }
    if (value instanceof Map) {
      const object: Record<string, unknown> = {}
      for (const [key, item] of value) {
        object[String(key)] = toJSONSafeHelp(item, depth + 1, seen)
      }
      return object
    }

    const object: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value)) {
      if (typeof item === 'function') {
        continue
      }
      object[key] = toJSONSafeHelp(item, depth + 1, seen)
    }
    return object
  } finally {
    seen.delete(value)
  }
}

function isSerializable(value: object): boolean {
  if (
    Array.isArray(value) ||
    value instanceof Set ||
    value instanceof Map ||
    value instanceof Point ||
    value instanceof Size ||
    value instanceof Rect
  ) {
    return true
  }
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}
