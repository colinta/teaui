import {
  type ApplicationTerminal,
  FullscreenTerminal,
  InlineTerminal,
  type Terminal as TermTerminal,
  isKeyEvent,
  isMouseEvent,
  isPasteEvent,
  isFocusEvent,
  type InlineRegion,
  type InputEvent as TermInputEvent,
  type TerminalOptions,
} from '@teaui/term'

import {Size} from './geometry.js'
import {type Program, type ScreenDisplay} from './types.js'
import type {View} from './View.js'
import type {SystemEvent} from './events/index.js'
import {
  translateTermKeyEvent,
  translateTermMouseEvent,
} from './events/translate.js'

export type ResolvedScreenDisplay =
  | {mode: 'fullscreen'}
  | {mode: 'inline'; region: InlineRegion; clearOnExit: boolean}

/**
 * Wraps @teaui/term's Terminal for use by Screen and the public API.
 * Translates low-level terminal input into SystemEvents that Screen can consume.
 */
export class TerminalProgram implements Program {
  #terminal: ApplicationTerminal
  #rootView?: View
  readonly display: ResolvedScreenDisplay

  constructor(
    display: ScreenDisplay = {mode: 'fullscreen'},
    terminalOptions: Pick<TerminalOptions, 'stdout' | 'stdin' | 'env'> = {},
  ) {
    if (display.mode === 'inline') {
      const height = display.height
      const terminal = new InlineTerminal({
        ...terminalOptions,
        height:
          height === 'natural'
            ? ({columns, rows}) => this.#naturalHeight(columns, rows)
            : height,
        clearOnExit: display.clearOnExit,
      })
      this.#terminal = terminal
      this.display = {
        mode: 'inline',
        region: terminal.region,
        clearOnExit: terminal.clearOnExit,
      }
    } else {
      this.#terminal = new FullscreenTerminal(terminalOptions)
      this.display = {mode: 'fullscreen'}
    }
    this.#terminal.enableWriteBuffer()
  }

  get terminal(): TermTerminal {
    return this.#terminal
  }

  // --- SGRTerminal interface ---

  get cols(): number {
    return this.#terminal.cols
  }

  get rows(): number {
    return this.#terminal.rows
  }

  move(x: number, y: number, sameRow = false): void {
    this.#terminal.moveTo(x, y, sameRow)
  }

  write(str: string): void {
    this.#terminal.write(str)
  }

  flush(): void {
    this.#terminal.flushWrites()
  }

  // --- Lifecycle ---

  /**
   * Start reading input (raw mode), without entering the display. The view
   * constructor of `Screen.start` runs after this, so it can talk to the
   * terminal: write to it, and read replies with `onceRawData`.
   */
  startInput(): void {
    this.#terminal.startInput()
  }

  /**
   * Enter the display: the alternate screen, or the inline region. A
   * natural-height region is as tall as `rootView`'s natural height, so the
   * display can only be entered once the root view exists.
   */
  enterDisplay(rootView: View): void | Promise<void> {
    this.#rootView = rootView
    return this.#terminal.setup()
  }

  /**
   * Leave the display and stop reading input. Also stops input that was
   * started without entering the display (a view constructor threw).
   */
  teardown(): void {
    try {
      this.#terminal.teardown()
    } finally {
      this.#terminal.stopInput()
    }
  }

  get isUpdatingRegion(): boolean {
    return this.#terminal.isUpdatingRegion
  }

  refreshHeight(): Promise<boolean> {
    return this.#terminal.refreshHeight()
  }

  // --- Events ---

  /**
   * Subscribe to translated system events from terminal input.
   * Returns an unsubscribe function.
   */
  onEvents(listener: (event: SystemEvent) => void): () => void {
    return this.#terminal.onInput((event: TermInputEvent) => {
      if (isFocusEvent(event)) {
        listener({type: event.focused ? 'focus' : 'blur'})
        return
      }

      if (isKeyEvent(event)) {
        listener(translateTermKeyEvent(event))
        return
      }

      if (isPasteEvent(event)) {
        listener({type: 'paste', text: event.text})
        return
      }

      if (isMouseEvent(event)) {
        const mouseEvent = translateTermMouseEvent(event)
        if (mouseEvent) {
          listener(mouseEvent)
        }
        return
      }
    })
  }

  /**
   * Subscribe to terminal resize events.
   * Returns an unsubscribe function.
   */
  onResize(listener: () => void): () => void {
    return this.#terminal.onResize(() => listener())
  }

  /**
   * Listen for raw data once (for iTerm2 proprietary escape sequences, etc.)
   */
  onceRawData(fn: (...args: any[]) => void): void {
    this.#terminal.onceRawData(fn)
  }

  #naturalHeight(columns: number, rows: number): number {
    const height =
      this.#rootView?.naturalSize(new Size(columns, rows)).height ?? rows
    return Math.max(1, Math.min(rows, Math.ceil(height)))
  }
}
