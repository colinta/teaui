import {describe, expect, it, vi} from 'vitest'
import React, {useState} from 'react'
import {Root, Screen, TerminalProgram} from '@teaui/core'
import {Stack, Text} from '../lib/components'
import {render} from '../lib/reconciler'

/** An inline, natural-height TerminalProgram that does not touch the terminal. */
function inlineProgram() {
  const program = new TerminalProgram({mode: 'inline', height: 'natural'})
  const terminal = program.terminal
  vi.spyOn(terminal, 'reserveRows').mockResolvedValue({x: 0, y: 0})
  vi.spyOn(terminal, 'startInput').mockReturnValue(terminal)
  vi.spyOn(terminal, 'enterApplication').mockReturnValue(terminal)
  vi.spyOn(terminal, 'flushWrites').mockReturnValue(terminal)
  vi.spyOn(terminal, 'clearRows').mockReturnValue(terminal)
  vi.spyOn(terminal, 'exitApplication').mockReturnValue(terminal)
  vi.spyOn(terminal, 'stopInput').mockReturnValue(terminal)
  return program
}

describe("inline display with height: 'natural'", () => {
  it('is as tall as the React content, and grows with it', async () => {
    let addLine: () => void = () => {}
    function App() {
      const [lines, setLines] = useState(['one', 'two'])
      addLine = () => setLines(current => [...current, 'more'])
      return (
        <Stack.down>
          {lines.map((line, index) => (
            <Text key={index}>{line}</Text>
          ))}
        </Stack.down>
      )
    }

    // what run() does: measure the (empty) Root, start the screen, then
    // render into it
    const program = inlineProgram()
    const root = new Root()
    await program.setupRootView(root)
    const screen = new Screen(program, root)
    screen.start()
    const unmount = render(screen, root, <App />)
    await vi.waitFor(() => expect(program.rows).toBe(2))

    addLine()
    await vi.waitFor(() => expect(program.rows).toBe(3))

    unmount()
    screen.stop()
    program.teardown()
  })
})
