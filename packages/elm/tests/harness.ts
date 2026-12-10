import {Input, Root, testRender, type View} from '@teaui/core'
import {ElmHost} from '../lib/host.js'
import type {InMessage, OutMessage, TreeNode} from '../lib/protocol.js'

/**
 * Mounts an ElmHost in a test screen, with a fake Elm on the other end: the
 * test sends trees and commands, and reads what the host sent back.
 */
export function mountHost({width = 30, height = 6} = {}) {
  const root = new Root()
  const t = testRender(root, {width, height})
  const sent: InMessage[] = []
  const exits: number[] = []
  const errors: unknown[] = []
  let renders = 0
  const host = new ElmHost({
    root,
    send: message => sent.push(structuredClone(message)),
    render() {
      renders += 1
      t.render()
    },
    requestFocus: view => root.screen!.requestFocus(view),
    exit: code => exits.push(code),
    onError: error => errors.push(error),
  })

  let gen = 0
  return {
    t,
    root,
    host,
    sent,
    exits,
    errors,
    get renders() {
      return renders
    },
    /** Sends a tree, as Elm's render after an update, and applies it. */
    render(tree: TreeNode, {ack = 0} = {}) {
      host.receive({type: 'render', gen: ++gen, ack, tree})
      host.flush()
    },
    receive(message: OutMessage) {
      host.receive(message)
    },
    text() {
      return t.terminal.textContent()
    },
    view<T extends View = View>(id: string): T {
      const view = host.viewById(id)
      if (!view) {
        throw new Error(`no view with id ${id}`)
      }
      return view as T
    },
    input(id: string): Input {
      return this.view<Input>(id)
    },
  }
}

/** Waits for queued microtasks, which is when the host sends events. */
export function settle() {
  return new Promise(resolve => setTimeout(resolve, 0))
}

export function text(value: string, extra: Partial<TreeNode> = {}): TreeNode {
  return {t: 'elm-text', p: {text: value}, ...extra}
}

export function stack(
  children: TreeNode[],
  extra: Partial<TreeNode> = {},
): TreeNode {
  return {t: 'tui-stack', p: {direction: 'down'}, c: children, ...extra}
}
