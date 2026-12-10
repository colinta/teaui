import type {Rect, Point} from './geometry.js'
import {Size} from './geometry.js'
import {
  type EventSource,
  type Program,
  type ScreenOptions,
  type Unsubscribe,
} from './types.js'
import {View} from './View.js'
import {Viewport} from './Viewport.js'
import {Buffer} from './Buffer.js'
import type {
  HotKeyDef,
  KeyEvent,
  MouseDestination,
  MouseEventListenerName,
  SystemEvent,
  SystemMouseEvent,
} from './events/index.js'
import {isMouseWheel} from './events/index.js'
import {TerminalProgram} from './TerminalProgram.js'
import {isScreenRoot, type ScreenDisplay} from './types.js'
import {FocusManager} from './managers/FocusManager.js'
import type {Modal} from './components/Modal.js'
import {ModalManager} from './managers/ModalManager.js'
import {MouseManager} from './managers/MouseManager.js'
import {TickManager} from './managers/TickManager.js'
import {Root} from './components/Root.js'
import {UnboundSystem} from './System.js'

type ViewConstructor<T extends View> = (
  program: TerminalProgram,
) => T | Promise<T>

/**
 * A ViewConstructor that receives a Program (for use with Screen constructor directly).
 */
export type ProgramViewConstructor<T extends View> = (
  program: Program,
) => T | Promise<T>

type ScreenKeyListener = (char: string, key: KeyEvent) => void

type NaturalSizeRefreshState = 'idle' | 'refreshing' | 'refreshing-dirty'

interface ScreenEventMap {
  focusChange: (view: View | undefined) => void
  /**
   * A mouse button was pressed on `view` (the topmost view that registered for
   * the event). Emitted before the view receives the event. Containers can use
   * this to react to presses on their descendants, e.g. `Window` raises itself.
   */
  mousePress: (view: View, event: SystemMouseEvent) => void
  /**
   * A view requested keyboard focus (`screen.requestFocus`,
   * `system.requestFocus`). Emitted before the focus changes, so that
   * containers can make sure the view can take focus (e.g. `Window` activates
   * itself, because inactive windows disable focus).
   */
  focusRequest: (view: View) => void
}

export class Screen {
  #program: Program
  #onExit: (() => void)[] = []
  #keyListeners: {pattern: string; fn: ScreenKeyListener}[] = []
  #cleanupEvents = new Set<Unsubscribe>()
  #isFocused: boolean
  #exit: () => void
  #isRunning = false
  #didStop = false
  #naturalSizeRefreshState: NaturalSizeRefreshState = 'idle'
  #renderRequestedDuringRegionUpdate = false
  #pendingWheel: SystemMouseEvent | undefined

  rootView: View

  #buffer: Buffer
  #focusManager = new FocusManager({
    onRequestFocus: view => this.#emit('focusRequest', view),
  })
  #modalManager = new ModalManager()
  #mouseManager = new MouseManager({
    onPress: (view, event) => this.#emit('mousePress', view, event),
  })
  #tickManager = new TickManager(() => this.render())
  #eventListeners: {
    [K in keyof ScreenEventMap]: Set<ScreenEventMap[K]>
  } = {
    focusChange: new Set(),
    mousePress: new Set(),
    focusRequest: new Set(),
  }

  static async start(): Promise<[Screen, TerminalProgram, Root]>

  static async start<T extends View>(
    viewConstructor: T | ViewConstructor<T>,
    opts?: Partial<ScreenOptions>,
  ): Promise<[Screen, TerminalProgram, T]>

  /**
   * Start the TeaUI application. Expects a root node (I recommend Root, it
   * consumes all the available screen space) *or* an async function that creates the
   * root node, and accepts a small amount of options.
   *
   * A root node that implements `ScreenRoot` hears which display it is the
   * root of, before it is first measured.
   *
   * @return the Screen, the TerminalProgram that controls the terminal, and the root node
   * instance.
   */
  static async start<T extends View = Root>(
    viewConstructor: T | ViewConstructor<T> = new Root() as unknown as T,
    opts?: Partial<ScreenOptions>,
  ): Promise<[Screen, TerminalProgram, T]> {
    opts ??= {}
    opts = {
      quitChar: 'C-c',
      ...opts,
    }

    const program = new TerminalProgram(opts.display, opts.terminal)
    let screen: Screen | undefined

    try {
      await program.setup()

      const rootView =
        viewConstructor instanceof View
          ? viewConstructor
          : await viewConstructor(program)

      if (opts.emoji !== undefined) {
        rootView.purpose = rootView.purpose.merge({emoji: opts.emoji})
      }

      if (isScreenRoot(rootView)) {
        rootView.screenDisplayWillStart(opts.display ?? FULLSCREEN)
      }

      await program.setupRootView(rootView)

      const startedScreen = new Screen(program, rootView, {exit: opts.exit})
      screen = startedScreen
      startedScreen.onExit(() => {
        program.teardown()
      })

      if (opts.quitChar) {
        startedScreen.key(opts.quitChar, () => {
          startedScreen.exit()
        })
      }

      startedScreen.start()

      return [startedScreen, program, rootView]
    } catch (error) {
      if (screen) {
        screen.stop()
      } else {
        try {
          program.teardown()
        } catch {
          // Preserve the startup error after making a best effort to restore the terminal.
        }
      }
      throw error
    }
  }

  constructor(
    program: Program,
    rootView: View,
    {
      isFocused = true,
      exit = exitNodeProcess,
    }: {isFocused?: boolean; exit?: () => void} = {},
  ) {
    this.#program = program
    this.#exit = exit
    this.#buffer = new Buffer()
    this.rootView = rootView
    this.#isFocused = isFocused
  }

  onExit(callback: () => void) {
    this.#onExit.push(callback)
  }

  /**
   * Register a key binding on the screen.
   * Pattern: 'escape', 'C-c', 'C-q', 'return', etc.
   */
  key(pattern: string | string[], fn: ScreenKeyListener): void {
    const patterns = Array.isArray(pattern) ? pattern : [pattern]
    for (const p of patterns) {
      this.#keyListeners.push({pattern: p, fn})
    }
  }

  /**
   * Called from Screen.start(). Don't call this yourself unless you wanted
   * to construct your own 'program'. I recommend starting with a
   * copy of the implementation of Screen.start.
   */
  start() {
    this.#isRunning = true
    try {
      this.rootView.moveToScreen(this)

      this.addEventSource(this.#program)
      this.#cleanupEvents.add(
        this.#program.onResize(() => {
          this.dispatch({type: 'resize'})
        }),
      )

      this.render()
    } catch (error) {
      this.stop()
      throw error
    }
  }

  /**
   * Restore the terminal and detach input. Attempt every synchronous cleanup,
   * including every onExit callback, then return any failures.
   */
  stop(): Error[] {
    if (this.#didStop) {
      return []
    }
    this.#didStop = true
    this.#isRunning = false
    this.#pendingWheel = undefined
    const tasks = [
      () => this.#tickManager.stop(),
      () => this.rootView.moveToScreen(undefined),
      ...this.#cleanupEvents,
      ...this.#onExit,
    ]
    const errors: Error[] = []
    for (const cleanup of tasks) {
      try {
        cleanup()
      } catch (error) {
        errors.push(
          error instanceof Error
            ? error
            : new Error(
                typeof error === 'string' ? error : 'Screen cleanup failed',
                {cause: error},
              ),
        )
      }
    }
    this.#cleanupEvents.clear()
    this.#onExit.splice(0)

    return errors
  }

  /**
   * Stops (putting the screen back in normal mode and buffer) and then calls
   * the `exit` option, which defaults to `process.exit(0)`.
   */
  exit(): Error[] {
    const errors = this.stop()
    this.#exit()
    return errors
  }

  /**
   * Deliver an event through the same pipeline as terminal input, including
   * screen.key() bindings (and quitChar). trigger() is the lower-level API.
   */
  dispatch(event: SystemEvent) {
    if (!this.#isRunning) {
      return
    }
    if (event.type === 'resize') {
      // A resize can move an inline region without changing its logical size.
      this.#buffer.invalidate()
    } else if (event.type === 'key') {
      // Screen bindings can inspect the frame or act on geometry too.
      this.#flushWheelRender()
      if (!this.#isRunning) {
        return
      }
      for (const {pattern, fn} of this.#keyListeners) {
        if (matchKeyPattern(pattern, event)) {
          fn(event.char, event)
          if (!this.#isRunning) {
            return
          }
        }
      }
    }
    this.trigger(event)
  }

  /**
   * Subscribe another input source to dispatch(). The returned function detaches
   * it; stop() detaches all sources. The caller owns the source's lifecycle.
   */
  addEventSource(source: EventSource): Unsubscribe {
    if (this.#didStop) {
      throw new Error('Cannot add an event source to a stopped screen')
    }
    const cleanup = source.onEvents(event => this.dispatch(event))
    const unsubscribe = () => {
      if (this.#cleanupEvents.delete(unsubscribe)) {
        cleanup()
      }
    }
    this.#cleanupEvents.add(unsubscribe)
    // A source may synchronously emit an event that stops the screen on subscribe.
    if (this.#didStop) {
      unsubscribe()
    }
    return unsubscribe
  }

  #flushWheelRender() {
    if (this.#pendingWheel) {
      this.render()
    }
  }

  /**
   * Apply input immediately. Wheel paints coalesce on the next frame tick;
   * other input flushes pending wheel work before being handled. Call render()
   * explicitly when a caller needs a synchronously painted frame.
   */
  trigger(event: SystemEvent) {
    if (this.#didStop) {
      return
    }
    const wheel =
      event.type === 'mouse' && isMouseWheel(event) ? event : undefined
    const previous = this.#pendingWheel
    // Hit-testing uses the last painted frame. Do not carry a burst across a
    // pointer/modifier change, or into a click/key/resize that needs fresh geometry.
    if (previous && (!wheel || !sameWheelPointer(previous, wheel))) {
      this.#flushWheelRender()
      if (this.#didStop) {
        return
      }
    }
    if (wheel) {
      // Deliver every delta in order (including reversals at scroll bounds),
      // without retaining an input queue. Only the paint is deferred.
      this.triggerMouse(wheel)
      if (!this.#didStop) {
        this.#pendingWheel = {...wheel}
        this.needsRender()
      }
      return
    }
    switch (event.type) {
      case 'resize':
      case 'focus':
      case 'blur':
        break
      case 'key':
        this.triggerKeyboard(event)
        break
      case 'paste':
        this.triggerPaste(event.text)
        break
      case 'mouse': {
        this.triggerMouse(event)
        break
      }
    }

    this.render()
  }

  /**
   * Requests a modal to be presented. The modal is pushed onto a stack and
   * rendered after the main view tree. Multiple modals can be stacked.
   */
  requestModal(modal: Modal, rect: Rect) {
    return this.#modalManager.requestModal(
      modal,
      rect,
      this.#focusManager.currentFocusView,
    )
  }

  /**
   * @return boolean Whether the current view has focus
   */
  registerFocus(view: View, isDefault: boolean, native = true): boolean {
    return this.#focusManager.registerFocus(view, isDefault, native)
  }

  /** @see FocusManager.registerDisabledFocus */
  registerDisabledFocus(view: View) {
    this.#focusManager.registerDisabledFocus(view)
  }

  registerHotKey(view: View, key: HotKeyDef) {
    return this.#focusManager.registerHotKey(view, key)
  }

  registerKeyboard(view: View) {
    return this.#focusManager.registerKeyboard(view)
  }

  registerKeyTap(
    view: View,
    spec: HotKeyDef | 'all',
    deliver: (event: KeyEvent) => void,
  ) {
    return this.#focusManager.registerKeyTap(view, spec, deliver)
  }

  requestFocus(view: View) {
    return this.#focusManager.requestFocus(view)
  }

  /** @internal Restores focus after a modal is dismissed. */
  restoreFocus(view: View | undefined) {
    if (this.#isFocused) {
      this.#focusManager.restoreFocus(view)
    } else {
      this.#focusManager.unfocus()
    }
  }

  get currentFocusView(): View | undefined {
    return this.#focusManager.currentFocusView
  }

  get hotKeyViews(): [View, HotKeyDef][] {
    return this.#focusManager.hotKeyViews
  }

  /**
   * Subscribe to a screen event. Returns an unsubscribe function.
   */
  on<K extends keyof ScreenEventMap>(
    event: K,
    listener: ScreenEventMap[K],
  ): Unsubscribe {
    this.#eventListeners[event].add(listener)
    return () => {
      this.#eventListeners[event].delete(listener)
    }
  }

  #emit<K extends keyof ScreenEventMap>(
    event: K,
    ...args: Parameters<ScreenEventMap[K]>
  ) {
    for (const listener of this.#eventListeners[event]) {
      ;(listener as (...a: any[]) => void)(...args)
    }
  }

  triggerKeyboard(event: KeyEvent) {
    this.#focusManager.trigger(translateKeyEvent(event), event)
  }

  triggerPaste(text: string) {
    this.#focusManager.triggerPaste(text)
  }

  /**
   * @see MouseManager.registerMouse
   */
  registerMouse(
    view: View,
    offset: Point,
    point: Point,
    eventNames: MouseEventListenerName[],
    destination?: MouseDestination,
  ) {
    this.#mouseManager.registerMouse(
      view,
      offset,
      point,
      eventNames,
      destination,
    )
  }

  checkMouse(view: View, x: number, y: number) {
    this.#mouseManager.checkMouse(view, x, y)
  }

  triggerMouse(systemEvent: SystemMouseEvent): void {
    const system = new UnboundSystem(this.#focusManager)
    this.#mouseManager.trigger(systemEvent, system)
  }

  registerTick(view: View) {
    this.#tickManager.registerTick(view)
  }

  /**
   * Manually advance tick animations by `dt` milliseconds.
   * Useful for testing animations without real timers.
   */
  tick(dt: number) {
    this.#tickManager.triggerTick(dt)
  }

  preRender(view: View) {
    if (this.#focusManager.determineFocus()) {
      this.#emit('focusChange', this.#focusManager.currentFocusView)
    }

    this.#modalManager.reset()
    this.#tickManager.reset()
    this.#mouseManager.reset()
    this.#focusManager.reset(view === this.rootView)

    if (!this.#isFocused) {
      this.#focusManager.unfocus()
    }
  }

  /**
   * @return boolean Whether or not to rerender the view due to focus or mouse change
   */
  commit() {
    const system = new UnboundSystem(this.#focusManager)
    const focusNeedsRender = this.#focusManager.commit()
    const mouseNeedsRender = this.#mouseManager.commit(system)

    if (focusNeedsRender) {
      this.#emit('focusChange', this.#focusManager.currentFocusView)
    }

    return focusNeedsRender || mouseNeedsRender
  }

  needsRender() {
    if (!this.#didStop) {
      this.#tickManager.needsRender()
    }
  }

  viewNaturalSizeDidChange(view: View): void {
    if (view !== this.rootView || !this.#isRunning) {
      return
    }
    if (this.#naturalSizeRefreshState !== 'idle') {
      this.#naturalSizeRefreshState = 'refreshing-dirty'
      return
    }

    this.#naturalSizeRefreshState = 'refreshing'
    void this.#refreshNaturalHeight().catch(error => {
      queueMicrotask(() => {
        throw error
      })
    })
  }

  async #refreshNaturalHeight(): Promise<void> {
    try {
      while (this.#isRunning) {
        this.#naturalSizeRefreshState = 'refreshing'
        const didChangeHeight = await this.#program.refreshHeight()
        if (this.#isRunning) {
          if (didChangeHeight) {
            this.#buffer.invalidate()
            this.render()
          } else if (this.#renderRequestedDuringRegionUpdate) {
            this.render()
          }
        }

        if (!this.#isNaturalSizeRefreshDirty()) {
          return
        }
      }
    } finally {
      this.#naturalSizeRefreshState = 'idle'
    }
  }

  #isNaturalSizeRefreshDirty(): boolean {
    return this.#naturalSizeRefreshState === 'refreshing-dirty'
  }

  /** Delegate ANSI capture to Buffer. Does not trigger a render. */
  snapshot(): string {
    return this.#buffer.snapshot()
  }

  render() {
    if (this.#didStop) {
      return
    }
    if (this.#program.isUpdatingRegion) {
      this.#renderRequestedDuringRegionUpdate = true
      return
    }
    this.#renderRequestedDuringRegionUpdate = false
    // Consume requests before drawing, not afterward: invalidations raised by
    // render/commit still need a subsequent frame. An explicit render also
    // satisfies any wheel/tick work that was already pending.
    this.#tickManager.beginRender()
    this.#pendingWheel = undefined

    const screenSize = new Size(this.#program.cols, this.#program.rows)
    this.#buffer.resize(screenSize)

    this.#modalManager.beginFrame()
    // this may be called again by renderModals, before the last modal renders
    this.preRender(this.rootView)

    const viewport = new Viewport(this, this.#buffer, screenSize)
    this.rootView.render(viewport)
    const rerenderView = this.#modalManager.renderModals(this, viewport)
    const needsRerender = this.commit()

    // one -and only one- re-render if a change is detected to focus or mouse-hover
    if (needsRerender) {
      rerenderView.render(viewport)
    }

    this.#tickManager.endRender()

    this.#buffer.flush(this.#program)
  }
}

function sameWheelPointer(a: SystemMouseEvent, b: SystemMouseEvent): boolean {
  return (
    a.x === b.x &&
    a.y === b.y &&
    a.ctrl === b.ctrl &&
    a.alt === b.alt &&
    a.gui === b.gui &&
    a.shift === b.shift
  )
}

function matchKeyPattern(pattern: string, event: KeyEvent): boolean {
  return event.full === pattern
}

/**
 * These are mostly due to my own terminal keybindings; would be better to have
 * these configured in some .rc file.
 */
function translateKeyEvent(event: KeyEvent): KeyEvent {
  if (event.full === 'A-b') {
    return {
      type: 'key',
      full: 'A-left',
      name: 'left',
      ctrl: false,
      alt: true,
      gui: false,
      shift: false,
      char: '1;9D',
    }
  }
  if (event.full === 'A-f') {
    return {
      type: 'key',
      full: 'A-right',
      name: 'right',
      ctrl: false,
      alt: true,
      gui: false,
      shift: false,
      char: '1;9C',
    }
  }
  return event
}

interface NodeExitProcess {
  exit(code: number): void
  stdout?: {
    writable?: boolean
    writableEnded?: boolean
    write(data: string, callback: () => void): unknown
  }
}

function exitNodeProcess() {
  const nodeProcess = (globalThis as {process?: NodeExitProcess}).process
  if (!nodeProcess) {
    return
  }

  const exitProcess = () => nodeProcess.exit(0)
  const stdout = nodeProcess.stdout
  if (stdout?.writable && !stdout.writableEnded) {
    // Teardown may have queued cursor movement and erase sequences. Wait for
    // stdout to process them before forcing the process to exit.
    stdout.write('', exitProcess)
  } else {
    setTimeout(exitProcess, 0)
  }
}

const FULLSCREEN: ScreenDisplay = {mode: 'fullscreen'}
