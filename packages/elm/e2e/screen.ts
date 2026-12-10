import {vi} from 'vitest'
import {
  type Program,
  removeAnsi,
  Screen,
  type SystemEvent,
  TerminalProgram,
  TestProgram,
  type View,
} from '@teaui/core'
import type {ElmMain} from '../lib/loadElm.js'
import {run, type RunOptions, type Running} from '../lib/run.js'

/**
 * Runs an Elm program on a TestProgram, the way `run()` runs it on a
 * terminal, and drives it with keys and mouse events.
 *
 * With `inline`, it runs on a TerminalProgram with an inline display of
 * `height: 'natural'`, in a terminal of `cols` × `rows` that is never
 * written to.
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
  let program: Program | undefined
  Screen.start = (async (view: View, screenOptions?: {exit?: () => void}) => {
    if (inline) {
      const inlineProgram = inlineTerminalProgram(cols, rows)
      await inlineProgram.setup()
      await inlineProgram.setupRootView(view)
      program = inlineProgram
    } else {
      program = new TestProgram({cols, rows})
    }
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
  const send = (event: SystemEvent) => running.screen.dispatch(event)

  const harness = {
    running,
    program: testProgram,
    exits,
    text() {
      return testProgram instanceof TestProgram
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
    },
  }
  return harness
}

function inlineTerminalProgram(cols: number, rows: number) {
  const stdout = {
    columns: cols,
    rows,
    isTTY: true,
    write: () => true,
    on() {},
    off() {},
    once() {},
    removeListener() {},
  }
  const program = new TerminalProgram(
    {mode: 'inline', height: 'natural'},
    {stdout: stdout as any},
  )
  const terminal = program.terminal
  vi.spyOn(terminal, 'reserveRows').mockResolvedValue({x: 0, y: 0})
  for (const method of [
    'startInput',
    'stopInput',
    'enterApplication',
    'exitApplication',
    'flushWrites',
    'clearRows',
  ] as const) {
    vi.spyOn(terminal, method).mockReturnValue(terminal)
  }
  return program
}
