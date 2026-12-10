import {afterEach, describe, expect, it, vi} from 'vitest'
import React, {useState} from 'react'
import {Stack, Text} from '../lib/components'
import {run} from '../lib/reconciler'
import {fakeInlineTerminal} from './inline-terminal'

describe("run() with an inline display of height: 'natural'", () => {
  let cleanup: (() => void) | undefined
  afterEach(() => {
    cleanup?.()
    cleanup = undefined
  })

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

    const fake = fakeInlineTerminal(40, 24)
    const [screen, , , unmount] = await run(<App />, {
      display: {mode: 'inline', height: 'natural'},
      terminal: fake.terminal,
      exit() {},
    })
    cleanup = () => {
      unmount()
      screen.stop()
      fake.restore()
    }
    await vi.waitFor(() => expect(fake.reservedRows()).toBe(2))

    addLine()
    await vi.waitFor(() => expect(fake.reservedRows()).toBe(3))
  })
})
