import {Screen, TestProgram, type View} from '@teaui/core'
import type {ElmMain} from '../lib/loadElm.js'
import {run, type RunOptions, type Running} from '../lib/run.js'

/**
 * Runs an Elm program on a TestProgram, the way `run()` runs it on a
 * terminal, and drives it with keys and mouse events.
 */
export async function startElm(
  main: ElmMain,
  {
    cols = 40,
    rows = 10,
    ...options
  }: {cols?: number; rows?: number} & RunOptions = {},
) {
  const originalStart = Screen.start
  let program: TestProgram | undefined
  Screen.start = (async (view: View, screenOptions?: {exit?: () => void}) => {
    program = new TestProgram({cols, rows})
    const screen = new Screen(program, view, {exit: screenOptions?.exit})
    screen.start()
    return [screen, program, view]
  }) as unknown as typeof Screen.start

  const exits: number[] = []
  let running: Running
  try {
    running = (await run(main, {
      size: {width: cols, height: rows},
      mode: 'interactive',
      interceptConsole: false,
      ...options,
      screen: {exit: () => exits.push(1), ...options.screen},
    })) as Running
  } finally {
    Screen.start = originalStart
  }
  const testProgram = program!

  const harness = {
    running,
    program: testProgram,
    exits,
    text() {
      return testProgram.terminal.textContent()
    },
    key(name: string, {ctrl = false} = {}) {
      testProgram.sendEvent({
        type: 'key',
        name: name as any,
        char: name === 'space' ? ' ' : name.length === 1 ? name : '',
        full: ((ctrl ? 'C-' : '') + name) as any,
        ctrl,
        alt: false,
        gui: false,
        shift: false,
      })
    },
    type(text: string) {
      for (const char of text) {
        harness.key(char)
      }
    },
    click(x: number, y: number) {
      for (const name of ['mouse.button.down', 'mouse.button.up'] as const) {
        testProgram.sendEvent({
          type: 'mouse',
          name,
          x,
          y,
          button: 'left',
          ctrl: false,
          alt: false,
          gui: false,
          shift: false,
        })
      }
    },
    /** Waits until the screen shows `text` (Elm answers asynchronously). */
    async waitFor(expected: string | RegExp, timeout = 2000) {
      const start = Date.now()
      for (;;) {
        const text = harness.text()
        if (
          typeof expected === 'string'
            ? text.includes(expected)
            : expected.test(text)
        ) {
          return text
        }
        if (Date.now() - start > timeout) {
          throw new Error(
            `Timed out waiting for ${String(expected)}. The screen shows:\n${text}`,
          )
        }
        await new Promise(resolve => setTimeout(resolve, 5))
      }
    },
    /** Waits for Elm and the host to settle. */
    async settle(ms = 30) {
      await new Promise(resolve => setTimeout(resolve, ms))
    },
    stop() {
      running.stop()
    },
  }
  return harness
}
