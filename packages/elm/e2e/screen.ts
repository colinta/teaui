import {
  removeAnsi,
  Screen,
  type SystemEvent,
  TestProgram,
  type View,
} from '@teaui/core'
import {fakeInlineTerminal} from './inline-terminal.js'
import type {ElmMain} from '../lib/loadElm.js'
import {run, type RunOptions, type Running} from '../lib/run.js'

/**
 * Runs an Elm program on a TestProgram, the way `run()` runs it on a
 * terminal, and drives it with keys and mouse events.
 *
 * With `inline`, it runs through the real `Screen.start`, with an inline
 * display of `height: 'natural'`, in a terminal of `cols` × `rows` that is
 * never written to.
 */
export async function startElm(
  main: ElmMain,
  {
    cols = 40,
    rows = 10,
    inline = false,
    ...options
  }: {cols?: number; rows?: number; inline?: boolean} & RunOptions = {},
) {
  const originalStart = Screen.start
  const exits: number[] = []
  // inline: the real Screen.start, on a terminal that is never written to
  const fake = inline ? fakeInlineTerminal(cols, rows) : undefined
  let program: TestProgram | undefined
  if (!fake) {
    Screen.start = (async (view: View, screenOptions?: {exit?: () => void}) => {
      program = new TestProgram({cols, rows})
      const screen = new Screen(program, view, {exit: screenOptions?.exit})
      screen.start()
      return [screen, program, view]
    }) as unknown as typeof Screen.start
  }

  let running: Running
  try {
    running = (await run(main, {
      size: {width: cols, height: rows},
      mode: 'interactive',
      interceptConsole: false,
      ...options,
      screen: {
        exit: () => exits.push(1),
        ...(fake && {
          display: {mode: 'inline', height: 'natural'},
          terminal: fake.terminal,
        }),
        ...options.screen,
      },
    })) as Running
  } finally {
    Screen.start = originalStart
  }
  const testProgram = program
  const send = (event: SystemEvent) => running.screen.dispatch(event)

  const harness = {
    running,
    exits,
    /** The height of the inline region (with `inline`). */
    regionRows() {
      return fake?.reservedRows()
    },
    text() {
      return testProgram
        ? testProgram.terminal.textContent()
        : removeAnsi(running.screen.snapshot())
            .split('\n')
            .map(line => line.trimEnd())
            .join('\n')
    },
    key(name: string, {ctrl = false} = {}) {
      send({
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
        send({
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
      fake?.restore()
    },
  }
  return harness
}
