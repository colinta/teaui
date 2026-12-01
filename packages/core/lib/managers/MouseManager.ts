import {View} from '../View.js'
import {Point} from '../geometry.js'
import {System, UnboundSystem} from '../System.js'
import type {
  MouseDestination,
  MouseDownEvent,
  MouseEventListener,
  MouseEventListenerName,
  MouseEventName,
  MouseEventTarget,
  SystemMouseEvent,
} from '../events/index.js'
import {isMouseButton, isMouseWheel} from '../events/index.js'

function mouseKey(x: number, y: number) {
  return `${~~x},${~~y}`
}

export interface MouseManagerOptions {
  /**
   * Called before a 'mouse.button.down' is delivered, with the view that will
   * receive it (the topmost view at that location).
   */
  onPress?: (view: View, event: SystemMouseEvent) => void
}

export class MouseManager {
  #onPress: MouseManagerOptions['onPress']
  #prevListener?: MouseEventListener
  #mouseListeners: Map<string, MouseEventListener> = new Map()
  #mouseMoveTargets: MouseEventTarget[] = []
  #mouseDownEvent: MouseDownEvent | undefined
  #mousePosition?: Point

  constructor({onPress}: MouseManagerOptions = {}) {
    this.#onPress = onPress
  }

  reset() {
    if (this.#mouseDownEvent || !this.#mousePosition) {
      this.#prevListener = undefined
    } else {
      this.#prevListener = this.getMouseListener(
        this.#mousePosition.x,
        this.#mousePosition.y,
      )
    }

    this.#mouseListeners = new Map()
  }

  /**
   * @return boolean Whether the mouse.move targets changed
   */
  commit(system: UnboundSystem): boolean {
    if (this.#mouseDownEvent || !this.#mousePosition) {
      return false
    }

    const listener = this.getMouseListener(
      this.#mousePosition.x,
      this.#mousePosition.y,
    )
    const prev = new Set(
      this.#prevListener?.move.map(target => target.destination) ?? [],
    )
    const next = new Set(listener?.move.map(target => target.destination) ?? [])
    let same = prev.size === next.size
    if (same) {
      for (const destination of prev) {
        if (!next.has(destination)) {
          same = false
          break
        }
      }
    }

    if (!same) {
      this.trigger(
        {
          type: 'mouse',
          name: 'mouse.move.in',
          button: 'unknown',
          ctrl: false,
          alt: false,
          gui: false,
          shift: false,
          ...this.#mousePosition,
        },
        system,
      )
    }

    return !same
  }

  /**
   * Multiple views can claim the mouse.move event; they will all receive it.
   * Only the last view to claim button or wheel events will receive those events.
   *
   * A view can register several destinations (its own `receiveMouse`, plus any
   * external listeners that asked for specific events). All of the view's
   * destinations that registered for an event receive it, once.
   *
   * @param destination Defaults to the view's native destination
   *   (`view.receiveMouse`).
   */
  registerMouse(
    view: View,
    offset: Point,
    point: Point,
    eventNames: MouseEventListenerName[],
    destination: MouseDestination = view._nativeMouse,
  ) {
    const resolved = offset.offset(point)
    const key = mouseKey(resolved.x, resolved.y)
    const target: MouseEventTarget = {view, offset, destination}
    const listener = this.#mouseListeners.get(key) ?? {move: []}
    for (const eventName of eventNames) {
      if (eventName === 'mouse.move') {
        // the latest registration for a destination replaces earlier ones
        listener.move = listener.move.filter(
          existing => existing.destination !== destination,
        )
        listener.move.unshift(target)
      } else if (eventName.startsWith('mouse.button.')) {
        switch (eventName) {
          case 'mouse.button.left':
            this.#addTarget(listener, 'buttonLeft', target)
            break
          case 'mouse.button.middle':
            this.#addTarget(listener, 'buttonMiddle', target)
            break
          case 'mouse.button.right':
            this.#addTarget(listener, 'buttonRight', target)
            break
          case 'mouse.button.all':
            this.#addTarget(listener, 'buttonAll', target)
            break
        }
      } else if (eventName === 'mouse.wheel') {
        this.#addTarget(listener, 'wheel', target)
      }
      this.#mouseListeners.set(key, listener)
    }
  }

  /**
   * A different view replaces the current target; the same view adds to it.
   */
  #addTarget(
    listener: MouseEventListener,
    prop: 'buttonAll' | 'buttonLeft' | 'buttonMiddle' | 'buttonRight' | 'wheel',
    target: MouseEventTarget,
  ) {
    const existing = listener[prop]
    if (!existing || existing[0].view !== target.view) {
      listener[prop] = [target]
      return
    }

    const next = existing.filter(
      other => other.destination !== target.destination,
    )
    if (target.destination.isNative) {
      next.unshift(target)
    } else {
      next.push(target)
    }
    listener[prop] = next
  }

  checkMouse(view: View, x: number, y: number) {
    const listener = this.getMouseListener(x, y)
    if (!listener) {
      return
    }

    const ancestors = new Set<View>([view])
    for (let parent = view.parent; parent; parent = parent!.parent) {
      ancestors.add(parent)
    }

    ;(
      [
        'buttonAll',
        'buttonLeft',
        'buttonMiddle',
        'buttonRight',
        'wheel',
      ] as const
    ).forEach(prop => {
      const targets = listener[prop]
      if (!targets) {
        return
      }
      if (!ancestors.has(targets[0].view)) {
        listener[prop] = undefined
      } else if (targets.some(target => target.destination.backgroundOnly)) {
        const remaining = targets.filter(
          target => !target.destination.backgroundOnly,
        )
        listener[prop] = remaining.length ? remaining : undefined
      }
    })
    listener.move = listener.move.filter(
      ({view, destination}) =>
        ancestors.has(view) && !destination.backgroundOnly,
    )

    this.#mouseListeners.set(mouseKey(x, y), listener)
  }

  hasMouseDownListener(x: number, y: number, event: SystemMouseEvent) {
    const listener = this.getMouseListener(x, y)
    if (!listener) {
      return false
    }

    switch (event.button) {
      case 'left':
        return Boolean(listener.buttonLeft || listener.buttonAll)
      case 'middle':
        return Boolean(listener.buttonMiddle || listener.buttonAll)
      case 'right':
        return Boolean(listener.buttonRight || listener.buttonAll)
    }

    return false
  }

  getMouseListener(x: number, y: number) {
    return this.#mouseListeners.get(mouseKey(x, y))
  }

  trigger(systemEvent: SystemMouseEvent, system: UnboundSystem): void {
    if (
      systemEvent.name === 'mouse.button.down' &&
      !this.#mouseDownEvent &&
      !this.hasMouseDownListener(systemEvent.x, systemEvent.y, systemEvent)
    ) {
      // If there's no listener for the mouse down event, unfocus the current view.
      system.focusManager.unfocus()
      return
    }

    this.#mousePosition = new Point(systemEvent.x, systemEvent.y)

    if (systemEvent.name === 'mouse.move.in' && this.#mouseDownEvent) {
      return this.trigger(
        {
          ...systemEvent,
          name: 'mouse.button.up',
          button: this.#mouseDownEvent.button,
        },
        system,
      )
    }

    if (this.#mouseDownEvent) {
      // ignore scroll wheel
      if (!isMouseButton(systemEvent)) {
        return
      }
      this.#dragMouse(systemEvent, this.#mouseDownEvent, system)

      if (systemEvent.name === 'mouse.button.up') {
        this.#moveMouse({...systemEvent, name: 'mouse.move.in'}, system)
      }
    } else if (isMouseButton(systemEvent)) {
      this.#pressMouse(systemEvent, system)
    } else if (isMouseWheel(systemEvent)) {
      this.#scrollMouse(systemEvent, system)
    } else {
      this.#moveMouse(systemEvent, system)
    }
  }

  #getListeners(systemEvent: SystemMouseEvent): MouseEventTarget[] {
    const listener = this.getMouseListener(systemEvent.x, systemEvent.y)
    if (!listener) {
      return []
    }

    if (isMouseButton(systemEvent)) {
      let specific: MouseEventTarget[] | undefined
      switch (systemEvent.button) {
        case 'left':
          specific = listener.buttonLeft
          break
        case 'middle':
          specific = listener.buttonMiddle
          break
        case 'right':
          specific = listener.buttonRight
          break
        default:
          return []
      }

      const all = listener.buttonAll
      if (!specific) {
        return all ?? []
      }
      if (!all || all[0].view !== specific[0].view) {
        return specific
      }

      // The same view registered for this button *and* for all buttons: it gets
      // both sets of destinations (native first).
      return [
        ...specific,
        ...all.filter(
          target =>
            !specific.some(other => other.destination === target.destination),
        ),
      ].sort(
        (a, b) =>
          Number(b.destination.isNative) - Number(a.destination.isNative),
      )
    } else if (isMouseWheel(systemEvent)) {
      return listener.wheel ?? []
    } else {
      return listener.move
    }
  }

  #sendMouse(
    systemEvent: Omit<SystemMouseEvent, 'name'>,
    eventName: MouseEventName,
    target: MouseEventTarget,
    system: System,
  ) {
    const location = new Point(systemEvent.x, systemEvent.y)
    const position = new Point(
      systemEvent.x - target.offset.x,
      systemEvent.y - target.offset.y,
    )
    const event = {
      ...systemEvent,
      name: eventName,
      position,
    }
    target.destination.deliver(event, system, location)
  }

  #dragMouse(
    systemEvent: SystemMouseEvent,
    mouseDown: MouseDownEvent,
    unboundSystem: UnboundSystem,
  ) {
    const isUp = systemEvent.name === 'mouse.button.up'
    if (isUp) {
      this.#mouseDownEvent = undefined
    }

    // Each destination that received the press tracks its own "inside" state,
    // so a larger external region never changes a native drag-inside area.
    const current = this.#getListeners(systemEvent)
    for (const target of mouseDown.targets) {
      const isInside = current.some(
        other => other.destination === target.destination,
      )
      const system = unboundSystem.bind(target.view)
      if (isUp) {
        this.#sendMouse(
          systemEvent,
          isInside ? 'mouse.button.up' : 'mouse.button.cancel',
          target,
          system,
        )
      } else {
        if (isInside && target.wasInside) {
          this.#sendMouse(
            systemEvent,
            'mouse.button.dragInside',
            target,
            system,
          )
        } else if (isInside) {
          this.#sendMouse(systemEvent, 'mouse.button.enter', target, system)
        } else if (target.wasInside) {
          this.#sendMouse(systemEvent, 'mouse.button.exit', target, system)
        } else {
          this.#sendMouse(
            systemEvent,
            'mouse.button.dragOutside',
            target,
            system,
          )
        }

        target.wasInside = isInside
      }
    }

    if (!isUp) {
      this.#mouseDownEvent = mouseDown
    }
  }

  #pressMouse(systemEvent: SystemMouseEvent, system: UnboundSystem) {
    const targets = this.#getListeners(systemEvent)
    if (targets.length === 0) {
      return
    }

    this.#onPress?.(targets[0].view, systemEvent)

    for (const target of targets) {
      this.#sendMouse(
        systemEvent,
        'mouse.button.down',
        target,
        system.bind(target.view),
      )
    }
    this.#mouseDownEvent = {
      targets: targets.map(target => ({...target, wasInside: true})),
      button: systemEvent.button,
    }
  }

  #scrollMouse(systemEvent: SystemMouseEvent, system: UnboundSystem) {
    for (const target of this.#getListeners(systemEvent)) {
      this.#sendMouse(
        systemEvent,
        systemEvent.name,
        target,
        system.bind(target.view),
      )
    }
  }

  #moveMouse(systemEvent: SystemMouseEvent, unboundSystem: UnboundSystem) {
    const targets = this.#getListeners(systemEvent)
    const topView = targets[0]?.view
    let prevTargets = this.#mouseMoveTargets
    for (const target of targets) {
      let didEnter = true
      prevTargets = prevTargets.filter(prev => {
        if (prev.destination === target.destination) {
          didEnter = false
          return false
        }
        return true
      })

      const system = unboundSystem.bind(target.view)
      if (didEnter) {
        this.#sendMouse(systemEvent, 'mouse.move.enter', target, system)
      }

      // every destination of the topmost view gets 'in'
      if (target.view === topView) {
        this.#sendMouse(systemEvent, 'mouse.move.in', target, system)
      } else {
        this.#sendMouse(systemEvent, 'mouse.move.below', target, system)
      }
    }
    this.#mouseMoveTargets = targets

    for (const target of prevTargets) {
      const system = unboundSystem.bind(target.view)
      this.#sendMouse(systemEvent, 'mouse.move.exit', target, system)
    }
  }
}
