import {describe, expect, it} from 'vitest'
import {charWidth, printableChars, type TerminalOutput} from '@teaui/term'
import {Buffer} from '../lib/Buffer.js'
import {Size} from '../lib/geometry.js'
import {Style} from '../lib/Style.js'
import {TerminalProgram} from '../lib/TerminalProgram.js'

// Consume actual ANSI, including pending-wrap behavior, with either of the
// emoji cursor advances observed across terminal emulators.
class EmojiTerminal {
  cells: {char: string; style: Style}[][]
  x = 0
  y = 0
  wrapPending = false
  style = Style.NONE

  constructor(
    readonly emojiWidth: 1 | 2,
    readonly width: number,
  ) {
    this.cells = Array.from({length: 2}, () =>
      Array.from({length: width}, () => ({char: ' ', style: Style.NONE})),
    )
  }

  write(ansi: string) {
    for (const char of printableChars(ansi)) {
      const position = char.match(/^\x1b\[(\d+);(\d+)H$/)
      const column = char.match(/^\x1b\[(\d+)G$/)
      if (position || column) {
        if (position) {
          this.y = Number(position[1]) - 1
          this.x = Number(position[2]) - 1
        } else if (column) {
          this.x = Number(column[1]) - 1
        }
        this.wrapPending = false
        continue
      }
      const measured = charWidth(char)
      if (!measured) {
        this.style =
          char === '\x1b[0m'
            ? Style.NONE
            : this.style.merge(Style.fromSGR(char, Style.NONE))
        continue
      }
      if (this.wrapPending) {
        this.x = 0
        this.y++
        this.wrapPending = false
      }
      const actual = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(
        char,
      )
        ? this.emojiWidth
        : measured
      this.cells[this.y][this.x] = {char, style: this.style}
      if (actual === 2) {
        this.cells[this.y][this.x + 1] = {char: '', style: this.style}
      }
      this.x += actual
      if (this.x >= this.width) {
        this.x = this.width - 1
        this.wrapPending = true
      }
    }
  }
}

function host(emulator: EmojiTerminal) {
  let output = ''
  const stdout: TerminalOutput = {
    columns: emulator.width,
    rows: 2,
    write(data) {
      output += data
      emulator.write(data)
    },
  }
  return {
    program: new TerminalProgram({mode: 'fullscreen'}, {stdout}),
    output: () => output,
    clear() {
      output = ''
    },
  }
}

const GLYPHS = ['🥧', '🛠️', '👨‍👩‍👧‍👦', '🇨🇦']
const PEN = new Style({foreground: 'red', background: 'blue', bold: true})

describe('Buffer compact cursor output', () => {
  it.each(GLYPHS)(
    'overwrites existing text with %s at both emoji widths',
    glyph => {
      for (const width of [1, 2] as const) {
        for (const origin of [0, 4] as const) {
          const emulator = new EmojiTerminal(width, 6)
          const terminal = host(emulator)
          const buffer = new Buffer()
          buffer.resize(new Size(6, 2))
          for (let x = 0; x < 6; x++) {
            buffer.writeChar('e', x, 0, Style.NONE)
          }
          buffer.flush(terminal.program)
          terminal.clear()

          buffer.writeChar(glyph, origin, 0, PEN)
          for (let x = 0; x < 6; x++) {
            if (x < origin || x >= origin + 2) {
              buffer.writeChar(' ', x, 0, PEN)
            }
          }
          buffer.writeChar('X', 0, 1, Style.NONE)
          buffer.flush(terminal.program)
          expect(emulator.cells[0][origin].char).toBe(glyph)
          expect(emulator.cells[0][origin + 1].char).toBe(
            width === 1 ? ' ' : '',
          )
          expect(emulator.cells[0][origin + 1].style.isEqual(PEN)).toBe(true)
          expect(emulator.cells[1][0].char).toBe('X')
          expect(terminal.output()).toContain(`  \x1b[${origin + 1}G${glyph}`)
        }
      }
    },
  )

  it('anchors only before the next dirty cell across an unchanged gap', () => {
    for (const width of [1, 2] as const) {
      const emulator = new EmojiTerminal(width, 6)
      const terminal = host(emulator)
      const buffer = new Buffer()
      buffer.resize(new Size(6, 1))
      for (const [x, char] of [...'ee   Q'].entries()) {
        buffer.writeChar(char, x, 0, Style.NONE)
      }
      buffer.flush(terminal.program)
      terminal.clear()
      buffer.writeChar('🥧', 0, 0, Style.NONE)
      for (let x = 2; x < 5; x++) {
        buffer.writeChar(' ', x, 0, Style.NONE)
      }
      buffer.writeChar('X', 5, 0, Style.NONE)
      buffer.flush(terminal.program)
      expect(emulator.cells[0][1].char).toBe(width === 1 ? ' ' : '')
      expect(emulator.cells[0][5].char).toBe('X')
      expect(terminal.output()).toBe('\x1b[1;1H  \x1b[1G🥧\x1b[6GX')
    }
  })
})
