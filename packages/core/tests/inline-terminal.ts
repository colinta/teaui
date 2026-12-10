import {vi} from 'vitest'
import {InlineTerminal, Terminal} from '@teaui/term'

/**
 * Lets `Screen.start` run an inline display without a real terminal: the
 * returned `terminal` option is a `cols` × `rows` stdout that is never written
 * to, and the terminal methods that talk to it are stubbed. Call `restore()`
 * when done (or use `vi.restoreAllMocks()`).
 */
export function fakeInlineTerminal(cols: number, rows: number) {
  const stdout = {
    columns: cols,
    rows,
    isTTY: true,
    write: () => true,
    on() {},
    removeListener() {},
  }
  const reserveRows = vi
    .spyOn(Terminal.prototype, 'reserveRows')
    .mockResolvedValue({x: 0, y: 0})
  const spies = [
    reserveRows,
    ...(
      [
        'startInput',
        'stopInput',
        'enterApplication',
        'exitApplication',
        'clearRows',
        'flushWrites',
      ] as const
    ).map(method =>
      vi
        .spyOn(Terminal.prototype, method)
        .mockImplementation(function (this: Terminal) {
          return this
        }),
    ),
    vi
      .spyOn(InlineTerminal.prototype, 'flushWrites')
      .mockImplementation(function (this: InlineTerminal) {
        return this
      }),
  ]
  return {
    terminal: {stdout: stdout as unknown as NodeJS.WriteStream},
    /** The height of the region the terminal last reserved. */
    reservedRows(): number | undefined {
      return reserveRows.mock.calls.at(-1)?.[0]
    },
    restore() {
      for (const spy of spies) {
        spy.mockRestore()
      }
    },
  }
}
