import {describe, it, expect} from 'vitest'
import {Buffer} from '../lib/Buffer.js'
import {Size} from '../lib/geometry.js'
import {Style} from '../lib/Style.js'
import type {SGRTerminal} from '../lib/terminal.js'

class RecordingTerminal implements SGRTerminal {
  cols = 3
  rows = 1
  ops: string[] = []

  move(x: number, y: number): void {
    this.ops.push(`move:${x},${y}`)
  }

  write(str: string): void {
    this.ops.push(`write:${str}`)
  }

  flush(): void {
    this.ops.push('flush')
  }
}

describe('Buffer', () => {
  it.each([undefined, 1, 2] as const)(
    'stores and emits tabs as a single space with known width %s',
    knownWidth => {
      const buffer = new Buffer()
      const terminal = new RecordingTerminal()
      buffer.resize(new Size(3, 1))
      buffer.writeChar('a', 0, 0, Style.NONE)
      buffer.writeChar('\t', 1, 0, Style.NONE, knownWidth)
      buffer.writeChar('b', 2, 0, Style.NONE)
      buffer.flush(terminal)

      expect(terminal.ops).toEqual([
        'move:0,0',
        'write:a',
        'write: ',
        'write:b',
        'flush',
      ])
      expect(buffer.snapshot()).not.toContain('\t')
    },
  )

  it.each(['⬜︎', '⬛︎', '🥧', '🛠️', '👨‍👩‍👧‍👦', '🇨🇦'])(
    'clears the trailing cell before drawing %s and realigns afterward',
    char => {
      const buffer = new Buffer()
      const terminal = new RecordingTerminal()

      buffer.resize(new Size(3, 1))
      buffer.writeChar(char, 0, 0, Style.NONE)
      buffer.writeChar('X', 2, 0, Style.NONE)
      buffer.flush(terminal)

      expect(terminal.ops).toEqual([
        'move:0,0',
        'move:1,0',
        'write: ',
        'move:0,0',
        `write:${char}`,
        'move:2,0',
        'write:X',
        'flush',
      ])
    },
  )

  it('pre-clears old text with the current pen on a diff-only redraw', () => {
    const buffer = new Buffer()
    const terminal = new RecordingTerminal()
    buffer.resize(new Size(3, 1))
    buffer.writeChar('e', 0, 0, Style.NONE)
    buffer.writeChar('e', 1, 0, Style.NONE)
    buffer.writeChar('X', 2, 0, Style.NONE)
    buffer.flush(terminal)
    terminal.ops = []

    const pen = new Style({foreground: 'red', background: 'blue', bold: true})
    buffer.writeChar('🛠️', 0, 0, pen)
    buffer.writeChar('X', 2, 0, Style.NONE)
    buffer.flush(terminal)
    expect(terminal.ops).toEqual([
      'move:0,0',
      `write:${pen.toSGR(Style.NONE)}`,
      'move:1,0',
      'write: ',
      'move:0,0',
      'write:🛠️',
      'move:2,0',
      'write:\x1b[0m',
      'flush',
    ])
  })

  it('clears the final cell without repositioning beyond the right edge', () => {
    const buffer = new Buffer()
    const terminal = new RecordingTerminal()
    buffer.resize(new Size(2, 1))
    buffer.writeChar('🥧', 0, 0, Style.NONE)
    buffer.flush(terminal)
    expect(terminal.ops).toEqual([
      'move:0,0',
      'move:1,0',
      'write: ',
      'move:0,0',
      'write:🥧',
      'flush',
    ])
  })

  it('does not clear beyond a single-cell emoji', () => {
    const buffer = new Buffer()
    const terminal = new RecordingTerminal()
    buffer.resize(new Size(2, 1))
    buffer.writeChar('▪️', 0, 0, Style.NONE)
    buffer.writeChar('X', 1, 0, Style.NONE)
    buffer.flush(terminal)
    expect(terminal.ops).toEqual([
      'move:0,0',
      'write:▪️',
      'move:1,0',
      'write:X',
      'flush',
    ])
  })
})
