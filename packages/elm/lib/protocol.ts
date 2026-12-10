/**
 * The JSON that crosses the two ports. The Elm half lives in
 * `elm/src/TeaUI/Internal/Protocol.elm`; keep them in step.
 */

export const PROTOCOL_VERSION = 1

export const PORT_OUT = 'teauiOut'
export const PORT_IN = 'teauiIn'
export const PORT_RESIZE = 'teauiResize'

/**
 * One element of the tree Elm sends after every update.
 */
export interface TreeNode {
  /** element type, e.g. `tui-button` */
  t: string
  /** key, for reordering children */
  k?: string
  /** id, for commands and queries */
  id?: string
  /** JSON props, using TeaUI's prop names */
  p?: Record<string, unknown>
  /** names of the handler props Elm listens to */
  on?: string[]
  /** children */
  c?: TreeNode[]
}

export interface RenderMessage {
  type: 'render'
  gen: number
  ack: number
  tree: TreeNode
}

export interface CommandMessage {
  type: 'command'
  name: 'focus'
  id: string
}

export interface QueryMessage {
  type: 'query'
  qid: number
  name: 'measure'
  id: string
}

export interface ExitMessage {
  type: 'exit'
  code: number
}

export interface ErrorMessage {
  type: 'error'
  message: string
}

export type OutMessage =
  | RenderMessage
  | CommandMessage
  | QueryMessage
  | ExitMessage
  | ErrorMessage

export interface EventMessage {
  path: number[]
  name: string
  args: unknown[]
}

export interface ReplyMessage {
  qid: number
  value: unknown
}

export interface InMessage {
  seq: number
  gen: number
  events: EventMessage[]
  replies: ReplyMessage[]
}

export interface Flags {
  teaui: {protocol: number; width: number; height: number}
  app: unknown
}

export function isOutMessage(value: unknown): value is OutMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as {type?: unknown}).type === 'string'
  )
}
