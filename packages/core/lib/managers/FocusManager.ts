import {View} from '../View.js'
import {match, type HotKeyDef, type KeyEvent} from '../events/index.js'

const UNFOCUS = Symbol('UNFOCUS')
type FocusView = View | undefined | typeof UNFOCUS

/**
 * An external key observer (see `View.addKeyboardListener`). It sees every
 * matching key event, in addition to - and never instead of - the native
 * routing (hotkeys, focused view, keyboard fallback).
 */
export type KeyTap = {
  view: View
  spec: HotKeyDef | 'all'
  deliver: (event: KeyEvent) => void
}

export interface FocusManagerOptions {
  /**
   * Called when a view requests focus (`requestFocus`), before the focus
   * changes. `Window` uses this to activate itself, so that the view isn't in a
   * focus-disabled region when it renders.
   */
  onRequestFocus?: (view: View) => void
}

export class FocusManager {
  #onRequestFocus: FocusManagerOptions['onRequestFocus']
  #didCommit = false
  #currentFocusView: FocusView
  #prevFocusView: FocusView
  #lastCommittedFocus: FocusView
  #lastCommittedRing: readonly View[] = []
  #focusRing: View[] = []
  #hotKeys: [View, HotKeyDef][] = []
  #keyboardListeners: View[] = []
  #keyTaps: KeyTap[] = []
  // Views that registered for focus *this frame*. 'native' means the view's own
  // render called `viewport.registerFocus()` (focused keys go to `receiveKey`,
  // `didFocus`/`didBlur` are called). 'explicit' means an external focus listener
  // registered the view, which makes it focusable but nothing more.
  #nativeFocus = new Set<View>()
  #explicitFocus = new Set<View>()
  #lastCommittedNative = true
  // Views that tried to register for focus in a focus-disabled region this
  // frame (see `Viewport.withFocusDisabled`).
  #disabledFocus = new Set<View>()

  constructor({onRequestFocus}: FocusManagerOptions = {}) {
    this.#onRequestFocus = onRequestFocus
  }

  /**
   * Rebuild the ring on each render. Only a root render starts a new frame;
   * rendering a modal must keep the previous frame's focus and ring.
   */
  reset(isRootView: boolean) {
    if (isRootView) {
      this.#prevFocusView = this.#currentFocusView
      this.#disabledFocus = new Set()
    }
    this.#currentFocusView = undefined
    this.#focusRing = []
    this.#hotKeys = []
    this.#keyboardListeners = []
    this.#keyTaps = []
    this.#nativeFocus = new Set()
    this.#explicitFocus = new Set()
    this.#didCommit = false
  }

  /**
   * A view that is focused only because of an external focus listener doesn't
   * get native key events. Views that never registered at all (focused via
   * `requestFocus`) keep their native behavior.
   */
  #isNativeFocus(view: View) {
    return this.#nativeFocus.has(view) || !this.#explicitFocus.has(view)
  }

  /**
   * @param original The key event before Screen translated it (see
   *   `translateKeyEvent`). Hotkeys match either one, so that a hotkey for
   *   'A-f' still works when 'A-f' is translated to 'A-right'.
   */
  trigger(event: KeyEvent, original: KeyEvent = event) {
    this.#triggerNative(event, original)

    for (const tap of this.#keyTaps) {
      if (tap.spec === 'all' || match(tap.spec, event)) {
        tap.deliver(event)
      }
    }
  }

  #triggerNative(event: KeyEvent, original: KeyEvent) {
    for (const [view, key] of this.#hotKeys) {
      if (match(key, original)) {
        return view._deliverKey(original)
      } else if (match(key, event)) {
        return view._deliverKey(event)
      }
    }

    const focused = this.#currentFocusView
    if (event.name === 'tab' && !event.ctrl && !event.alt && !event.gui) {
      if (event.shift) {
        this.prevFocus()
      } else {
        this.nextFocus()
      }
    } else if (focused && focused !== UNFOCUS && this.#isNativeFocus(focused)) {
      focused._deliverKey(event)
    } else if (this.#keyboardListeners.length > 0) {
      // Last registered = innermost view = highest priority
      this.#keyboardListeners[this.#keyboardListeners.length - 1]._deliverKey(
        event,
      )
    }
  }

  triggerPaste(text: string) {
    const focused = this.#currentFocusView
    if (focused && focused !== UNFOCUS && this.#isNativeFocus(focused)) {
      focused.receivePaste(text)
    }
  }

  /**
   * Returns whether the current view has focus.
   *
   * @param native Whether the view's own render registered (true), or an
   *   external focus listener did (false). A view may register both ways; it
   *   only appears once in the focus ring.
   */
  registerFocus(view: View, isDefault: boolean, native = true) {
    if (!this.#didCommit) {
      if (!this.#focusRing.includes(view)) {
        this.#focusRing.push(view)
      }
      ;(native ? this.#nativeFocus : this.#explicitFocus).add(view)
    }

    if (!this.#currentFocusView && this.#prevFocusView === view) {
      // The previously-focused view is re-registering — restore its focus
      // regardless of isDefault (it was explicitly focused via tab/click).
      this.#currentFocusView = view
      return true
    } else if (!this.#currentFocusView && !this.#prevFocusView && isDefault) {
      // First render: only isDefault views can claim initial focus.
      this.#currentFocusView = view
      return true
    } else if (this.#currentFocusView === view) {
      return true
    } else {
      return false
    }
  }

  get currentFocusView(): View | undefined {
    if (!this.#didCommit) {
      return this.#prevFocusView !== UNFOCUS ? this.#prevFocusView : undefined
    }

    return this.#currentFocusView && this.#currentFocusView !== UNFOCUS
      ? this.#currentFocusView
      : undefined
  }

  get hotKeyViews(): [View, HotKeyDef][] {
    return this.#hotKeys
  }

  registerHotKey(view: View, key: HotKeyDef) {
    if (this.#didCommit) {
      return
    }

    this.#hotKeys.push([view, key])
  }

  /**
   * Registers a fallback keyboard listener. When no hotkey matches and no view
   * has focus, key events are sent to the last (innermost) registered listener.
   */
  registerKeyboard(view: View) {
    if (this.#didCommit) {
      return
    }

    this.#keyboardListeners.push(view)
  }

  /**
   * Registers an external observer for key events (see `View.addKeyboardListener`).
   * Taps never consume the event.
   */
  registerKeyTap(
    view: View,
    spec: HotKeyDef | 'all',
    deliver: KeyTap['deliver'],
  ) {
    if (this.#didCommit) {
      return
    }

    this.#keyTaps.push({view, spec, deliver})
  }

  requestFocus(view: View) {
    this.#onRequestFocus?.(view)
    this.#currentFocusView = view
    return true
  }

  /**
   * The view is in a focus-disabled region: it isn't added to the focus ring,
   * and if it had focus, it loses it (and the focus isn't moved to another
   * view).
   */
  registerDisabledFocus(view: View) {
    this.#disabledFocus.add(view)
  }

  /**
   * Restores focus only when the view participated in the current frame's
   * focus ring. Otherwise, leaves the screen explicitly unfocused.
   */
  restoreFocus(view: View | undefined) {
    this.#currentFocusView =
      view && this.#focusRing.includes(view) ? view : UNFOCUS
  }

  unfocus() {
    this.#currentFocusView = UNFOCUS
  }

  #neighbourOfRemovedView(view: View) {
    const ring = this.#lastCommittedRing
    const index = ring.indexOf(view)
    // A view still mounted on this screen may just have stopped registering.
    const screen = this.#focusRing[0].screen
    if (index < 0 || (screen && view.screen === screen)) {
      return
    }

    // Take the order from the previous frame, but eligibility from this one.
    return [ring[index + 1], ring[index - 1]].find(neighbour =>
      this.#focusRing.includes(neighbour),
    )
  }

  determineFocus() {
    if (this.#prevFocusView === UNFOCUS && !this.#currentFocusView) {
      this.#currentFocusView = UNFOCUS
    } else if (
      this.#prevFocusView &&
      this.#prevFocusView !== UNFOCUS &&
      !this.#currentFocusView &&
      this.#disabledFocus.has(this.#prevFocusView)
    ) {
      // The previously-focused view is in a focus-disabled region (e.g. an
      // inactive Window): it loses focus, and nothing else gains it.
      this.#currentFocusView = UNFOCUS
    } else if (
      this.#focusRing.length > 0 &&
      this.#prevFocusView &&
      this.#prevFocusView !== UNFOCUS &&
      !this.#currentFocusView
    ) {
      this.#currentFocusView =
        this.#neighbourOfRemovedView(this.#prevFocusView) ?? this.#focusRing[0]
    } else if (
      this.#focusRing.length > 0 &&
      !this.#prevFocusView &&
      !this.#currentFocusView
    ) {
      // First render with focusable views but no default view claimed focus —
      // enter the unfocused state so that tab can move into the focus ring.
      this.#currentFocusView = UNFOCUS
    }

    // Detect focus changes and fire lifecycle events
    const prev = this.#lastCommittedFocus
    const current = this.#currentFocusView

    if (prev !== current) {
      if (prev && prev !== UNFOCUS) {
        prev._focusChanged(false, this.#lastCommittedNative)
      }
      if (current && current !== UNFOCUS) {
        this.#lastCommittedNative = this.#isNativeFocus(current)
        current._focusChanged(true, this.#lastCommittedNative)
      }
      this.#lastCommittedFocus = current
      return true
    }

    return false
  }

  /**
   * @return boolean Whether the focus changed
   */
  commit(): boolean {
    this.#didCommit = true
    const changed = this.determineFocus()
    this.#lastCommittedRing = this.#focusRing
    return changed
  }

  #reorderRing() {
    if (!this.#currentFocusView || this.#currentFocusView === UNFOCUS) {
      return
    }

    const index = this.#focusRing.indexOf(this.#currentFocusView)
    if (~index) {
      const pre = this.#focusRing.slice(0, index)
      this.#focusRing = this.#focusRing.slice(index).concat(pre)
    }
  }

  prevFocus() {
    if (!this.#currentFocusView || this.#currentFocusView === UNFOCUS) {
      this.#currentFocusView = this.#focusRing.at(-1)
      return
    }

    if (this.#focusRing.length <= 1) {
      this.#currentFocusView = UNFOCUS
      return
    }

    // If focused on the first item, unfocus instead of wrapping.
    const index = this.#focusRing.indexOf(this.#currentFocusView)
    if (index === 0) {
      this.#currentFocusView = UNFOCUS
      return
    }

    this.#reorderRing()

    const last = this.#focusRing.pop()!
    this.#focusRing.unshift(last)
    this.#currentFocusView = last
  }

  nextFocus() {
    if (!this.#currentFocusView || this.#currentFocusView === UNFOCUS) {
      this.#currentFocusView = this.#focusRing[0]
      return
    }

    if (this.#focusRing.length <= 1) {
      this.#currentFocusView = UNFOCUS
      return
    }

    // If focused on the last item, unfocus instead of wrapping.
    const index = this.#focusRing.indexOf(this.#currentFocusView)
    if (index === this.#focusRing.length - 1) {
      this.#currentFocusView = UNFOCUS
      return
    }

    this.#reorderRing()

    const first = this.#focusRing.shift()!
    this.#focusRing.push(first)

    this.#currentFocusView = this.#focusRing[0]
  }
}
