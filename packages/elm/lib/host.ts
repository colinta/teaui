import {
  acceptsChildren,
  type Container,
  insertView,
  removeView,
  type View,
} from '@teaui/core'
import {type Adapter, adapterFor, type Props} from './adapters.js'
import {controlledProps} from './controlled.js'
import type {
  EventMessage,
  InMessage,
  OutMessage,
  QueryMessage,
  RenderMessage,
  ReplyMessage,
  TreeNode,
} from './protocol.js'
import {
  createValueContext,
  decodeProps,
  toJSONSafe,
  type ValueContext,
} from './values.js'

export interface HostOptions {
  /** The view the tree is mounted in. */
  root: Container
  /** Sends a message to Elm (the `teauiIn` port). */
  send(message: InMessage): void
  /** Renders the screen, once per applied tree. */
  render(): void
  requestFocus(view: View): void
  exit(code: number): void
  onError(error: unknown): void
  log?(direction: 'fromElm' | 'toElm', message: unknown): void
}

interface Instance {
  type: string
  key: string | undefined
  id: string | undefined
  view: View
  adapter: Adapter
  /** the JSON props last applied */
  json: Record<string, unknown> | undefined
  handlerNames: string[]
  handlers: Map<string, (...args: unknown[]) => void>
  children: Instance[]
  path: number[]
  /** controlled props the view changed, and the event seq that reported it */
  emitted: Map<string, {seq: number; value: unknown}>
}

/**
 * The JS half of `@teaui/elm`. Receives trees and commands from Elm, turns
 * trees into TeaUI views, and sends the views' events back.
 *
 * Trees and commands are applied in a microtask, so that every message from
 * one Elm update (which may arrive in any order) is seen before any of them
 * is acted on, and only the newest tree is applied.
 */
export class ElmHost {
  #options: HostOptions
  #values: ValueContext = createValueContext()
  #root: Instance | undefined
  #ids = new Map<string, Instance>()

  /** gen of the applied tree */
  #gen = 0
  /** seq of the last message sent to Elm */
  #seq = 0

  #pendingRender: RenderMessage | undefined
  #pendingCommands: OutMessage[] = []
  #isFlushScheduled = false

  #events: EventMessage[] = []
  #replies: ReplyMessage[] = []
  #isSendScheduled = false

  #isStopped = false

  constructor(options: HostOptions) {
    this.#options = options
  }

  get gen() {
    return this.#gen
  }

  /**
   * Handles one message from Elm's `teauiOut` port.
   */
  receive(message: OutMessage) {
    if (this.#isStopped) {
      return
    }
    this.#options.log?.('fromElm', message)

    switch (message.type) {
      case 'render':
        if (!this.#pendingRender || this.#pendingRender.gen < message.gen) {
          this.#pendingRender = message
        }
        break
      case 'error':
        this.#options.onError(new Error(message.message))
        return
      default:
        this.#pendingCommands.push(message)
    }
    this.#scheduleFlush()
  }

  /**
   * Applies the pending tree and commands now, instead of in a microtask.
   */
  flush() {
    this.#isFlushScheduled = false
    if (this.#isStopped) {
      return
    }

    const render = this.#pendingRender
    this.#pendingRender = undefined
    if (render && render.gen > this.#gen) {
      this.#applyTree(render)
      this.#options.render()
    }

    const commands = this.#pendingCommands
    this.#pendingCommands = []
    for (const command of commands) {
      this.#runCommand(command)
      if (this.#isStopped) {
        return
      }
    }
  }

  stop() {
    this.#isStopped = true
  }

  /**
   * Finds the view of the element with this `id`.
   */
  viewById(id: string): View | undefined {
    return this.#ids.get(id)?.view
  }

  #scheduleFlush() {
    if (this.#isFlushScheduled) {
      return
    }
    this.#isFlushScheduled = true
    queueMicrotask(() => {
      if (this.#isFlushScheduled) {
        this.flush()
      }
    })
  }

  #runCommand(command: OutMessage) {
    switch (command.type) {
      case 'command':
        if (command.name === 'focus') {
          const view = this.viewById(command.id)
          if (view) {
            this.#options.requestFocus(view)
          }
        }
        break
      case 'query':
        this.#replies.push({qid: command.qid, value: this.#query(command)})
        this.#scheduleSend()
        break
      case 'exit':
        this.stop()
        this.#options.exit(command.code)
        break
    }
  }

  #query(query: QueryMessage): unknown {
    switch (query.name) {
      case 'measure': {
        const view = this.viewById(query.id)
        return view ? measure(view) : null
      }
      default:
        return null
    }
  }

  // Elm -> views

  #applyTree({gen, ack, tree}: RenderMessage) {
    this.#gen = gen
    this.#ids.clear()
    const previous = this.#root
    const next = this.#reconcile(previous, tree, [], ack)
    if (previous && next !== previous) {
      removeView(this.#options.root, previous.view)
    }
    if (next !== previous) {
      insertView(this.#options.root, next.view)
    }
    this.#root = next
  }

  #reconcile(
    existing: Instance | undefined,
    node: TreeNode,
    path: number[],
    ack: number,
  ): Instance {
    const reuse =
      existing !== undefined &&
      existing.type === node.t &&
      existing.key === node.k
    const previousChildren = reuse ? existing.children : []
    const children = this.#reconcileChildren(
      previousChildren,
      node.c ?? [],
      path,
      ack,
    )
    const childViews = children.map(child => child.view)

    let instance: Instance
    if (reuse) {
      instance = existing
      instance.path = path
      instance.id = node.id
      const childrenChanged = !sameList(
        previousChildren.map(child => child.view),
        childViews,
      )
      this.#placeChildren(instance, previousChildren, childViews)
      const {props, forced} = this.#props(instance, node, ack)
      if (
        forced ||
        !sameJSON(instance.json, node.p) ||
        !sameList(instance.handlerNames, node.on ?? []) ||
        (childrenChanged && UPDATE_ON_CHILDREN.has(instance.type))
      ) {
        instance.adapter.update(instance.view, props, childViews)
      }
      instance.json = node.p
      instance.handlerNames = node.on ?? []
      instance.children = children
    } else {
      const adapter = adapterFor(node.t)
      instance = {
        type: node.t,
        key: node.k,
        id: node.id,
        view: undefined as unknown as View,
        adapter,
        json: node.p,
        handlerNames: node.on ?? [],
        handlers: new Map(),
        children,
        path,
        emitted: new Map(),
      }
      const {props} = this.#props(instance, node, ack)
      instance.view = adapter.create(props, childViews)
      this.#placeChildren(instance, [], childViews)
      if (childViews.length) {
        // some props only apply once there are children (a Page's
        // activeIndex, a Tabs' selected tab)
        adapter.update(instance.view, props, childViews)
      }
    }

    if (node.id !== undefined) {
      this.#ids.set(node.id, instance)
    }
    return instance
  }

  #reconcileChildren(
    previous: Instance[],
    nodes: TreeNode[],
    path: number[],
    ack: number,
  ): Instance[] {
    const keyed = new Map<string, Instance>()
    for (const child of previous) {
      if (child.key !== undefined) {
        keyed.set(child.key, child)
      }
    }
    const used = new Set<Instance>()
    return nodes.map((node, index) => {
      let match: Instance | undefined
      if (node.k !== undefined) {
        match = keyed.get(node.k)
      } else {
        const candidate = previous[index]
        if (candidate && candidate.key === undefined) {
          match = candidate
        }
      }
      if (match && (match.type !== node.t || used.has(match))) {
        match = undefined
      }
      if (match) {
        used.add(match)
      }
      return this.#reconcile(match, node, [...path, index], ack)
    })
  }

  #placeChildren(
    instance: Instance,
    previous: Instance[],
    childViews: readonly View[],
  ) {
    if (instance.adapter.setChildren) {
      instance.adapter.setChildren(instance.view, childViews)
      return
    }
    syncChildren(
      instance.view,
      previous.map(child => child.view),
      childViews,
    )
  }

  /**
   * The props for the view: decoded JSON, handler closures, and the values of
   * controlled props that Elm has not seen yet.
   */
  #props(
    instance: Instance,
    node: TreeNode,
    ack: number,
  ): {props: Props; forced: boolean} {
    const props: Props = decodeProps(node.p, this.#values)
    for (const name of node.on ?? []) {
      props[name] = this.#handler(instance, name)
    }

    let forced = false
    for (const [prop, {seq, value}] of instance.emitted) {
      if (ack < seq) {
        if (node.p && prop in node.p) {
          props[prop] = value
        }
      } else {
        instance.emitted.delete(prop)
        // the view may show a value that Elm did not accept
        forced ||= node.p !== undefined && prop in node.p
      }
    }
    return {props, forced}
  }

  #handler(instance: Instance, name: string) {
    let handler = instance.handlers.get(name)
    if (!handler) {
      handler = (...args: unknown[]) => this.#emit(instance, name, args)
      instance.handlers.set(name, handler)
    }
    return handler
  }

  // views -> Elm

  #emit(instance: Instance, name: string, args: unknown[]) {
    if (this.#isStopped) {
      return
    }

    const changed = controlledProps(instance.type, name, args)
    if (changed) {
      for (const [prop, value] of Object.entries(changed)) {
        instance.emitted.set(prop, {seq: this.#seq + 1, value})
      }
    }

    this.#events.push({
      path: [...instance.path],
      name,
      args: args.map(toJSONSafe),
    })
    this.#scheduleSend()
  }

  #scheduleSend() {
    if (this.#isSendScheduled) {
      return
    }
    this.#isSendScheduled = true
    queueMicrotask(() => this.#send())
  }

  #send() {
    this.#isSendScheduled = false
    if (this.#isStopped) {
      return
    }
    if (!this.#events.length && !this.#replies.length) {
      return
    }

    const message: InMessage = {
      seq: ++this.#seq,
      gen: this.#gen,
      events: this.#events,
      replies: this.#replies,
    }
    this.#events = []
    this.#replies = []
    this.#options.log?.('toElm', message)
    try {
      this.#options.send(message)
    } catch (error) {
      this.#options.onError(error)
    }
  }
}

/**
 * Adapters whose props depend on their children (the list's data is one
 * index per child, the tree's items are its children).
 */
const UPDATE_ON_CHILDREN = new Set(['elm-list', 'elm-tree'])

/**
 * Makes `parent`'s children `next`, given that they were `previous`. Only
 * moves the children that are out of place.
 */
export function syncChildren(
  parent: View,
  previous: readonly View[],
  next: readonly View[],
) {
  if (!previous.length && !next.length) {
    return
  }
  if (!acceptsChildren(parent)) {
    throw new Error(`${parent.constructor.name} does not accept children`)
  }

  const keep = new Set(next)
  const current = previous.filter(view => {
    if (keep.has(view)) {
      return true
    }
    removeView(parent, view)
    return false
  })

  // front to back, so that new children are appended in order (some
  // containers, like Tabs, keep extra views in the order children arrive)
  for (let index = 0; index < next.length; index++) {
    const child = next[index]
    if (current[index] === child) {
      continue
    }

    insertView(parent, child, current[index])
    const at = current.indexOf(child)
    if (at !== -1) {
      current.splice(at, 1)
    }
    current.splice(index, 0, child)
  }
}

function measure(view: View) {
  let x = 0
  let y = 0
  for (
    let current: View | undefined = view;
    current;
    current = current.parent
  ) {
    x += current.origin.x
    y += current.origin.y
  }
  return {x, y, width: view.contentSize.width, height: view.contentSize.height}
}

function sameList<T>(left: readonly T[], right: readonly T[]): boolean {
  return (
    left.length === right.length &&
    left.every((item, index) => item === right[index])
  )
}

export function sameJSON(left: unknown, right: unknown): boolean {
  if (left === right) {
    return true
  }
  if (
    typeof left !== 'object' ||
    typeof right !== 'object' ||
    left === null ||
    right === null
  ) {
    return false
  }
  if (Array.isArray(left) !== Array.isArray(right)) {
    return false
  }
  if (Array.isArray(left)) {
    const rightArray = right as unknown[]
    return (
      left.length === rightArray.length &&
      left.every((item, index) => sameJSON(item, rightArray[index]))
    )
  }
  const leftKeys = Object.keys(left)
  const rightObject = right as Record<string, unknown>
  return (
    leftKeys.length === Object.keys(rightObject).length &&
    leftKeys.every(
      key =>
        Object.hasOwn(rightObject, key) &&
        sameJSON((left as Record<string, unknown>)[key], rightObject[key]),
    )
  )
}
