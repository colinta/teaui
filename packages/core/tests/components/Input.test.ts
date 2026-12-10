import {describe, it, expect} from 'vitest'
import {testRender} from '../../lib/TestScreen.js'
import {Box} from '../../lib/components/Box.js'
import {Input} from '../../lib/components/Input.js'
import {Size} from '../../lib/geometry.js'

describe('Input', () => {
  describe('rendering', () => {
    it('renders initial value', () => {
      const t = testRender(new Input({value: 'hello'}), {
        width: 20,
        height: 1,
      })
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders placeholder when empty', () => {
      const t = testRender(
        new Input({value: '', placeholder: 'Type here...'}),
        {width: 20, height: 1},
      )
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders wrapped single-line input across visual lines', () => {
      const t = testRender(new Input({value: 'abcdefghij', wrap: true}), {
        width: 5,
        height: 3,
      })
      expect(t.terminal.textContent()).toBe('abcde\nfghij')
    })

    it('renders empty input without crashing', () => {
      const t = testRender(new Input({value: ''}), {width: 20, height: 1})
      expect(t.terminal.textContent()).toBeDefined()
    })

    it('keeps tabs as two-cell editing units despite the one-space text default', () => {
      const input = new Input({value: 'a\tb'})
      expect(input.naturalSize(new Size(20, 1))).toEqual(new Size(5, 1))
      const t = testRender(input, {width: 20, height: 1})
      expect(t.terminal.textContent()).toMatchSnapshot()
      expect(t.terminal.charAt(3, 0)).toBe('b')
      expect(input.value).toBe('a\tb')
    })

    it('toggles invisible characters with alt+click', () => {
      const t = testRender(
        new Input({value: '\tline1\nline2', multiline: true}),
        {width: 20, height: 3},
      )
      expect(t.terminal.textContent()).toBe('⭾ line1⤦\nline2')

      t.sendMouse('mouse.button.down', {x: 0, y: 0}, {alt: true})
      t.sendMouse('mouse.button.up', {x: 0, y: 0}, {alt: true})
      expect(t.terminal.textContent()).toBe('  line1\nline2')

      t.sendMouse('mouse.button.down', {x: 0, y: 0}, {alt: true})
      t.sendMouse('mouse.button.up', {x: 0, y: 0}, {alt: true})
      expect(t.terminal.textContent()).toBe('⭾ line1⤦\nline2')
    })
  })

  describe('typing', () => {
    it('accepts single character', () => {
      let value = ''
      const input = new Input({
        value: '',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('a')
      expect(value).toBe('a')
    })

    it('accepts multiple characters', () => {
      let value = ''
      const input = new Input({
        value: '',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('a')
      t.sendKey('b')
      t.sendKey('c')
      expect(value).toBe('abc')
      expect(t.terminal.textContent()).toContain('abc')
    })

    it('appends to existing value', () => {
      let value = 'hi'
      const input = new Input({
        value: 'hi',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('!')
      expect(value).toBe('hi!')
    })

    it('does not restore the previous value after being cleared', () => {
      const input = new Input({value: '/help'})
      const t = testRender(input, {width: 20, height: 1})

      input.value = ''
      t.sendKey('r')

      expect(input.value).toBe('r')
    })

    it('handles space key', () => {
      let value = 'a'
      const input = new Input({
        value: 'a',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('space')
      expect(value).toBe('a ')
    })
  })

  describe('deletion', () => {
    it('backspace removes last character', () => {
      let value = 'hi'
      const input = new Input({
        value: 'hi',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('backspace')
      expect(value).toBe('h')
    })

    it('backspace on empty does nothing', () => {
      let changed = false
      const input = new Input({
        value: '',
        onChange() {
          changed = true
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('backspace')
      expect(changed).toBe(false)
    })

    it('delete removes character at cursor', () => {
      let value = 'abc'
      const input = new Input({
        value: 'abc',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('left')
      t.sendKey('left')
      t.sendKey('left')
      t.sendKey('delete')
      expect(value).toBe('bc')
    })

    it('delete word removes previous word', () => {
      let value = 'hello world'
      const input = new Input({
        value: 'hello world',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('backspace', {alt: true})
      expect(value).toBe('hello ')
    })
  })

  describe('cursor movement', () => {
    it('left arrow moves cursor left', () => {
      let value = ''
      const input = new Input({
        value: 'ab',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('left')
      t.sendKey('left')
      t.sendKey('x')
      expect(value).toBe('xab')
    })

    it('right arrow moves cursor right', () => {
      let value = ''
      const input = new Input({
        value: 'ab',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('left')
      t.sendKey('left')
      t.sendKey('right')
      t.sendKey('x')
      expect(value).toBe('axb')
    })

    it('ctrl+a moves to start', () => {
      let value = ''
      const input = new Input({
        value: 'abc',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('a', {ctrl: true})
      t.sendKey('x')
      expect(value).toBe('xabc')
    })

    it('end on an empty input without a placeholder keeps typing in order', () => {
      let value = ''
      const input = new Input({
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('end')
      for (const ch of 'dave') {
        t.sendKey(ch as any)
      }
      expect(value).toBe('dave')
    })

    it('ctrl+e moves to end', () => {
      let value = ''
      const input = new Input({
        value: 'abc',
        onChange(v) {
          value = v
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('a', {ctrl: true})
      t.sendKey('e', {ctrl: true})
      t.sendKey('x')
      expect(value).toBe('abcx')
    })
  })

  describe('cursor rendering', () => {
    it('cursor shown as underline at end of text', () => {
      const t = testRender(new Input({value: 'abc'}), {width: 10, height: 1})
      expect(t.terminal.getRow(0, 0, 3)).toBe('abc')
      expect(t.terminal.styleAt(3, 0).underline).toBe(true)
    })

    it('cursor moves visually with arrow keys', () => {
      const t = testRender(new Input({value: 'abc'}), {width: 10, height: 1})
      expect(t.terminal.styleAt(3, 0).underline).toBe(true)
      expect(t.terminal.styleAt(2, 0).underline).not.toBe(true)

      t.sendKey('left')
      expect(t.terminal.styleAt(2, 0).underline).toBe(true)
    })

    it('keeps the cursor visible after adding a newline to a full wrapped input', () => {
      const rows = ['1', '2', '3', '4', '5'].map(char => char.repeat(28))
      const input = new Input({
        value: rows.join(''),
        multiline: true,
        wrap: true,
      })
      const t = testRender(input, {width: 28, height: 6})

      t.sendKey('return')

      const visibleRows = rows.slice(1)
      visibleRows[0] = `…${visibleRows[0].slice(1)}`
      expect(t.terminal.textContent()).toBe(`${visibleRows.join('\n')}\n⤦`)
      expect(t.terminal.styleAt(0, 5).underline).toBe(true)
    })
  })

  describe('wrapped multiline cursor visibility', () => {
    const WIDTH = 28
    const HEIGHT = 6
    const fullRow = (char: string) => char.repeat(WIDTH)

    function cursorCells(t: ReturnType<typeof testRender>) {
      const cells: [number, number][] = []
      for (let y = 0; y < t.terminal.rows; y++) {
        for (let x = 0; x < t.terminal.cols; x++) {
          if (t.terminal.styleAt(x, y).underline) {
            cells.push([x, y])
          }
        }
      }
      return cells
    }

    function rowsOf(t: ReturnType<typeof testRender>) {
      return t.terminal.textContent().split('\n')
    }

    function wrappedInput(
      value: string,
      size = {width: WIDTH, height: HEIGHT},
    ) {
      const input = new Input({value, multiline: true, wrap: true})
      return {input, t: testRender(input, size)}
    }

    it('scrolls to a newline added after a partially filled final row', () => {
      const rows = '12345'.split('').map(fullRow)
      const {t} = wrappedInput(`${rows.join('')}${'6'.repeat(10)}`)

      // 6 rows exactly fit: nothing scrolled, cursor after the last character.
      expect(rowsOf(t)).toEqual([...rows, '6'.repeat(10)])
      expect(cursorCells(t)).toEqual([[10, 5]])

      t.sendKey('return')

      expect(rowsOf(t)).toEqual([
        `…${rows[1].slice(1)}`,
        rows[2],
        rows[3],
        rows[4],
        `${'6'.repeat(10)}⤦`,
      ])
      expect(cursorCells(t)).toEqual([[0, 5]])
    })

    it('keeps the cursor on the last row after repeated trailing newlines', () => {
      const rows = '12345'.split('').map(fullRow)
      const {t} = wrappedInput(rows.join(''))

      for (let count = 1; count <= 3; count++) {
        t.sendKey('return')
        expect(cursorCells(t)).toEqual([[0, 5]])
      }

      expect(rowsOf(t)).toEqual([
        `…${rows[3].slice(1)}`,
        rows[4],
        '⤦',
        '⤦',
        '⤦',
      ])
    })

    it('accumulates the heights of earlier wrapped logical lines', () => {
      const lines = ['A', 'B', 'C', 'D'].map(char => char.repeat(40))
      const {t} = wrappedInput(lines.join('\n'))

      // Each logical line is two rows (28 + 12 + newline sigil); 8 rows total.
      expect(rowsOf(t)).toEqual([
        `…${'B'.repeat(27)}`,
        `${'B'.repeat(12)}⤦`,
        'C'.repeat(28),
        `${'C'.repeat(12)}⤦`,
        'D'.repeat(28),
        'D'.repeat(12),
      ])
      expect(cursorCells(t)).toEqual([[12, 5]])
    })

    it('adds a newline inside a later wrapped logical line', () => {
      const lines = ['A', 'B', 'C', 'D'].map(char => char.repeat(40))
      const {t} = wrappedInput(lines.join('\n'))

      t.sendKey('return')

      expect(cursorCells(t)).toEqual([[0, 5]])
      // the new, empty row holds only the cursor (trailing blank row is trimmed)
      expect(rowsOf(t).at(-1)).toBe(`${'D'.repeat(12)}⤦`)
    })

    it('keeps the cursor visible moving up and down across wrapped rows', () => {
      const lines = ['A', 'B', 'C', 'D'].map(char => char.repeat(40))
      const {t} = wrappedInput(lines.join('\n'))

      for (let i = 0; i < 7; i++) {
        t.sendKey('up')
        expect(cursorCells(t)).toHaveLength(1)
      }
      // Once at the top of the text, the viewport shows the start of it.
      expect(rowsOf(t)[0]).toBe('A'.repeat(WIDTH))
      expect(cursorCells(t)[0][1]).toBe(0)

      for (let i = 0; i < 7; i++) {
        t.sendKey('down')
        expect(cursorCells(t)).toHaveLength(1)
      }
      expect(cursorCells(t)[0][1]).toBe(5)
      expect(rowsOf(t).at(-1)).toBe('D'.repeat(12))
    })

    it('keeps the cursor visible when moving the cursor to the start of the text', () => {
      const {t} = wrappedInput(
        fullRow('1') +
          fullRow('2') +
          fullRow('3') +
          fullRow('4') +
          fullRow('5') +
          fullRow('6') +
          fullRow('7'),
      )

      t.sendKey(',', {alt: true})
      expect(cursorCells(t)).toEqual([[0, 0]])
      expect(rowsOf(t)[0]).toBe(fullRow('1'))

      t.sendKey('.', {alt: true})
      expect(cursorCells(t)).toHaveLength(1)
      expect(cursorCells(t)[0][1]).toBe(5)
    })

    it('wraps a wide grapheme that does not fit onto the next row', () => {
      const {t} = wrappedInput('abcd界efgh', {width: 5, height: 3})

      expect(rowsOf(t)).toEqual(['abcd', '界efg', 'h'])
      expect(cursorCells(t)).toEqual([[1, 2]])
    })

    it('keeps the cursor visible after a newline when a wide grapheme wraps', () => {
      const {t} = wrappedInput('abcd界efgh', {width: 5, height: 3})

      t.sendKey('return')

      expect(cursorCells(t)).toEqual([[0, 2]])
    })

    it('recomputes cursor visibility when the width changes', () => {
      const rows = '12345'.split('').map(fullRow)
      const {input, t} = wrappedInput(rows.join(''))
      t.sendKey('return')
      expect(cursorCells(t)).toEqual([[0, 5]])

      input.update({
        value: input.value,
        multiline: true,
        wrap: true,
        width: 14,
      })
      t.render()

      expect(cursorCells(t)).toEqual([[0, 5]])
      expect(rowsOf(t).at(-1)).toBe('⤦')
    })
  })

  describe('multiline modes', () => {
    it('normalizes boolean aliases', () => {
      expect(new Input().multiline).toBe('disabled')
      expect(new Input({multiline: false}).multiline).toBe('disabled')
      expect(new Input({multiline: true}).multiline).toBe('multiline')
    })

    it('disabled preserves a single line and ignores Enter', () => {
      let submitted = false
      const input = new Input({
        value: 'first\nsecond',
        multiline: 'disabled',
        onSubmit() {
          submitted = true
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('return')
      t.sendKey('return', {shift: true})
      expect(input.value).toBe('first second')
      expect(submitted).toBe(false)
    })

    it('submit preserves a single line and submits on Enter', () => {
      let submitted = ''
      const input = new Input({
        value: 'first\nsecond',
        multiline: 'submit',
        onSubmit(value) {
          submitted = value
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('return')
      expect(input.value).toBe('first second')
      expect(submitted).toBe('first second')
    })

    it('multiline inserts newlines instead of submitting', () => {
      let submitted = false
      const input = new Input({
        value: 'test',
        multiline: 'multiline',
        onSubmit() {
          submitted = true
        },
      })
      const t = testRender(input, {width: 20, height: 3})
      t.sendKey('return')
      t.sendKey('return', {shift: true})
      expect(input.value).toBe('test\n\n')
      expect(submitted).toBe(false)
    })

    it('mixed submits on Enter and inserts a newline on Shift+Enter', () => {
      const submissions: string[] = []
      const input = new Input({
        value: 'test',
        multiline: 'mixed',
        onSubmit(value) {
          submissions.push(value)
        },
      })
      const t = testRender(input, {width: 20, height: 3})
      t.sendKey('return', {shift: true})
      expect(input.value).toBe('test\n')
      expect(submissions).toEqual([])

      t.sendKey('return')
      expect(input.value).toBe('test\n')
      expect(submissions).toEqual(['test\n'])
    })

    it('return does not fire onChange when submitting', () => {
      let changed = false
      const input = new Input({
        value: 'test',
        multiline: 'submit',
        onChange() {
          changed = true
        },
        onSubmit() {},
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('return')
      expect(changed).toBe(false)
    })
  })

  describe('isEnabled', () => {
    it('defaults to true', () => {
      expect(new Input({value: ''}).isEnabled).toBe(true)
    })

    it('ignores keys, paste, and submit when disabled', () => {
      let changed = false
      let submitted = false
      const input = new Input({
        value: 'test',
        multiline: 'submit',
        isEnabled: false,
        onChange() {
          changed = true
        },
        onSubmit() {
          submitted = true
        },
      })
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('a')
      t.sendKey('backspace')
      t.sendPaste('pasted')
      t.sendKey('return')
      expect(input.value).toBe('test')
      expect(changed).toBe(false)
      expect(submitted).toBe(false)
    })

    it('draws dimmed, without the cursor, when disabled', () => {
      const input = new Input({value: 'test', isEnabled: false})
      const t = testRender(input, {width: 20, height: 1})
      expect(t.terminal.textContent()).toMatchSnapshot()
      expect(t.terminal.styleOf('test')?.dim).toBe(true)
      expect(t.terminal.styleAt(4, 0).underline).not.toBe(true)
    })

    it('accepts input again after being enabled', () => {
      const input = new Input({value: 'test', isEnabled: false})
      const t = testRender(input, {width: 20, height: 1})
      t.sendKey('a')
      expect(input.value).toBe('test')

      input.isEnabled = true
      t.render()
      t.sendKey('a')
      expect(input.value).toBe('testa')
      expect(t.terminal.styleOf('testa')?.dim).not.toBe(true)
    })

    it('update() resets isEnabled to true when omitted', () => {
      const input = new Input({value: 'test', isEnabled: false})
      input.update({value: 'test'})
      expect(input.isEnabled).toBe(true)
    })
  })

  describe('paste', () => {
    it('inserts pasted text at cursor', () => {
      const input = new Input({value: ''})
      const t = testRender(input, {width: 30, height: 1})
      t.sendPaste('hello world')
      expect(input.value).toBe('hello world')
    })

    it('inserts pasted text at cursor position mid-text', () => {
      const input = new Input({value: 'ac'})
      const t = testRender(input, {width: 30, height: 1})
      t.sendKey('home')
      t.sendKey('right')
      t.sendPaste('b')
      expect(input.value).toBe('abc')
    })

    it('replaces selection with pasted text', () => {
      const input = new Input({value: 'hello world'})
      const t = testRender(input, {width: 30, height: 1})
      t.sendKey('home')
      t.sendKey('end', {shift: true})
      t.sendPaste('goodbye')
      expect(input.value).toBe('goodbye')
    })

    it('fires onChange on paste', () => {
      let changed: string | undefined
      const input = new Input({
        value: '',
        onChange(value) {
          changed = value
        },
      })
      const t = testRender(input, {width: 30, height: 1})
      t.sendPaste('pasted')
      expect(changed).toBe('pasted')
    })

    it('strips newlines in single-line mode', () => {
      const input = new Input({value: ''})
      const t = testRender(input, {width: 30, height: 1})
      t.sendPaste('line1\nline2\nline3')
      expect(input.value).toBe('line1line2line3')
    })

    it('preserves newlines in multiline mode', () => {
      const input = new Input({value: '', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendPaste('line1\nline2')
      expect(input.value).toBe('line1\nline2')
    })

    it('does nothing for empty paste', () => {
      let changed = false
      const input = new Input({
        value: 'hello',
        onChange() {
          changed = true
        },
      })
      const t = testRender(input, {width: 30, height: 1})
      t.sendPaste('')
      expect(input.value).toBe('hello')
      expect(changed).toBe(false)
    })
  })

  describe('indentation', () => {
    it('preserves indentation on enter', () => {
      const input = new Input({value: '  hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      // cursor is at end of '  hello'
      t.sendKey('enter')
      expect(input.value).toBe('  hello\n  ')
    })

    it('preserves tab indentation on enter', () => {
      const input = new Input({value: '\thello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('enter')
      expect(input.value).toBe('\thello\n\t')
    })

    it('shift+enter inserts plain newline without indent', () => {
      const input = new Input({value: '  hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('enter', {shift: true})
      expect(input.value).toBe('  hello\n')
    })

    it('alt+enter inserts plain newline without indent', () => {
      const input = new Input({value: '  hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('enter', {alt: true})
      expect(input.value).toBe('  hello\n')
    })

    it('ctrl+] indents with spaces by default', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey(']', {ctrl: true})
      expect(input.value).toBe('  hello')
    })

    it('ctrl+] indents with tab when tabs are used', () => {
      const input = new Input({value: '\tline1\nline2', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      // move to line 2
      t.sendKey('down')
      t.sendKey(']', {ctrl: true})
      expect(input.value).toBe('\tline1\n\tline2')
    })

    it('ctrl+[ removes two-space indent', () => {
      const input = new Input({value: '  hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('[', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('ctrl+[ removes tab indent', () => {
      const input = new Input({value: '\thello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('[', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('ctrl+[ does nothing without indentation', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('[', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('alt+tab inserts a literal tab', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey('tab', {alt: true})
      expect(input.value).toBe('hello\t')
    })
  })

  describe('cursor movement with tabs', () => {
    it('down from tab moves cursor to correct column', () => {
      const input = new Input({
        value: '\ttest\none\ntwo',
        multiline: true,
      })
      const t = testRender(input, {width: 30, height: 5})
      // Move cursor to start of input
      t.sendKey(',', {alt: true, shift: true})
      // Cursor is at position 0 (the tab char)
      // Press down: should move to 'o' in 'one' (column 0)
      t.sendKey('down')
      t.sendKey('!')
      expect(input.value).toBe('\ttest\n!one\ntwo')
    })

    it('down then down moves to correct position on third line', () => {
      const input = new Input({
        value: '\ttest\none\ntwo',
        multiline: true,
      })
      const t = testRender(input, {width: 30, height: 5})
      t.sendKey(',', {alt: true, shift: true})
      t.sendKey('down')
      t.sendKey('down')
      t.sendKey('!')
      expect(input.value).toBe('\ttest\none\n!two')
    })

    it('up from line below tab moves to correct column', () => {
      const input = new Input({
        value: '\ttest\none\ntwo',
        multiline: true,
      })
      const t = testRender(input, {width: 30, height: 5})
      // Move to start of 'one' line
      t.sendKey(',', {alt: true, shift: true})
      t.sendKey('down')
      // Now press up: should go back to tab char (column 0)
      t.sendKey('up')
      t.sendKey('!')
      expect(input.value).toBe('!\ttest\none\ntwo')
    })
  })

  describe('undo/redo', () => {
    it('ctrl+z undoes the last edit', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('!')
      expect(input.value).toBe('hello!')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('ctrl+- undoes the last edit', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('!')
      expect(input.value).toBe('hello!')
      t.sendKey('-', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('ctrl+shift+z redoes an undone edit', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('!')
      expect(input.value).toBe('hello!')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
      t.sendKey('z', {ctrl: true, shift: true})
      expect(input.value).toBe('hello!')
    })

    it('ctrl+shift+- redoes an undone edit', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('!')
      expect(input.value).toBe('hello!')
      t.sendKey('-', {ctrl: true})
      expect(input.value).toBe('hello')
      t.sendKey('-', {ctrl: true, shift: true})
      expect(input.value).toBe('hello!')
    })

    it('undo restores cursor position', () => {
      const input = new Input({value: 'abc', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      // cursor at end (pos 3), type '!'
      t.sendKey('!')
      expect(input.value).toBe('abc!')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('abc')
      // typing again should insert at restored cursor position (end)
      t.sendKey('?')
      expect(input.value).toBe('abc?')
    })

    it('consecutive inserts are grouped', () => {
      const input = new Input({value: '', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('a')
      t.sendKey('b')
      t.sendKey('c')
      expect(input.value).toBe('abc')
      // Single undo should revert all three characters
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('')
    })

    it('consecutive inserts at different positions are not grouped', () => {
      const input = new Input({value: 'ac', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      // Move cursor to after 'a'
      t.sendKey('a', {ctrl: true})
      t.sendKey('right')
      t.sendKey('b')
      expect(input.value).toBe('abc')
      // Move to end and type
      t.sendKey('e', {ctrl: true})
      t.sendKey('!')
      expect(input.value).toBe('abc!')
      // First undo reverts '!'
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('abc')
      // Second undo reverts 'b'
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('ac')
    })

    it('undo reverts backspace', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('backspace')
      expect(input.value).toBe('hell')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('undo reverts paste', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendPaste(' world')
      expect(input.value).toBe('hello world')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('new edit after undo clears redo stack', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('!')
      expect(input.value).toBe('hello!')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
      // New edit should clear redo
      t.sendKey('?')
      expect(input.value).toBe('hello?')
      // Redo should do nothing now
      t.sendKey('z', {ctrl: true, shift: true})
      expect(input.value).toBe('hello?')
    })

    it('undo does nothing when stack is empty', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('redo does nothing when stack is empty', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('z', {ctrl: true, shift: true})
      expect(input.value).toBe('hello')
    })

    it('multiple undos walk back through history', () => {
      const input = new Input({value: '', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('a')
      // move cursor to break grouping
      t.sendKey('left')
      t.sendKey('right')
      t.sendKey('b')
      expect(input.value).toBe('ab')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('a')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('')
    })

    it('undo reverts indent', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey(']', {ctrl: true})
      expect(input.value).toBe('  hello')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('hello')
    })

    it('undo reverts enter with indent', () => {
      const input = new Input({value: '  hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      t.sendKey('enter')
      expect(input.value).toBe('  hello\n  ')
      t.sendKey('z', {ctrl: true})
      expect(input.value).toBe('  hello')
    })
  })

  describe('focus', () => {
    it('only draws a single-line background on the first line', () => {
      const singleLine = testRender(
        new Input({value: 'hello', purpose: 'primary'}),
        {width: 10, height: 3},
      )
      expect(singleLine.terminal.styleAt(0, 0).background).toBeDefined()
      expect(singleLine.terminal.styleAt(0, 1).background).toBe('default')
      expect(singleLine.terminal.styleAt(0, 2).background).toBe('default')

      const multiline = testRender(
        new Input({value: 'hello', purpose: 'primary', multiline: true}),
        {width: 10, height: 3},
      )
      expect(multiline.terminal.styleAt(0, 1).background).toEqual(
        multiline.terminal.styleAt(0, 0).background,
      )
      expect(multiline.terminal.styleAt(0, 2).background).toEqual(
        multiline.terminal.styleAt(0, 0).background,
      )
    })

    it('uses distinct flat UI backgrounds for focus and rest', () => {
      const t = testRender(new Input({value: 'hello', purpose: 'primary'}), {
        width: 10,
        height: 1,
      })
      const rest = t.terminal.styleAt(0, 0)
      expect(rest.bold).toBe(true)
      expect(rest.background).not.toBe('default')
      expect(t.terminal.styleAt(9, 0).background).toEqual(rest.background)

      t.sendKey('tab')
      const focused = t.terminal.styleAt(0, 0)
      expect(focused.foreground).toEqual(rest.foreground)
      expect(focused.background).not.toBe('default')
      expect(focused.background).not.toEqual(rest.background)
      expect(focused.bold).not.toBe(true)
      expect(t.terminal.styleAt(9, 0).background).toEqual(focused.background)
    })

    it('inherits the parent surface as its resting background', () => {
      const t = testRender(
        new Box({
          border: 'single',
          purpose: 'primary',
          child: new Input({value: 'hello'}),
        }),
        {width: 10, height: 3},
      )
      t.sendKey('tab')

      expect(t.terminal.styleAt(0, 0).background).not.toBe('default')
      expect(t.terminal.styleAt(1, 1).background).toEqual(
        t.terminal.styleAt(0, 0).background,
      )
    })

    it('uses the lighter hover background separately from focus', () => {
      const t = testRender(new Input({value: 'hello', purpose: 'primary'}), {
        width: 10,
        height: 1,
      })
      t.sendKey('tab')
      const focused = t.terminal.styleAt(0, 0).background
      t.sendMouse('mouse.move.in', {x: 0, y: 0})

      expect(t.terminal.styleAt(0, 0).background).not.toBe('default')
      expect(t.terminal.styleAt(0, 0).background).not.toEqual(focused)
    })

    it('keeps placeholder text visible on resting and focused surfaces', () => {
      const t = testRender(
        new Input({placeholder: 'Type here', purpose: 'primary'}),
        {width: 10, height: 1},
      )
      const valued = testRender(
        new Input({value: 'hello', purpose: 'primary'}),
        {width: 10, height: 1},
      )

      const rest = t.terminal.styleAt(0, 0)
      expect(rest.bold).toBe(true)
      expect(rest.foreground).not.toEqual(rest.background)
      expect(rest.foreground).not.toEqual(
        valued.terminal.styleAt(0, 0).foreground,
      )
      expect(rest.background).toEqual(valued.terminal.styleAt(0, 0).background)

      t.sendKey('tab')
      valued.sendKey('tab')
      const focused = t.terminal.styleAt(0, 0)
      expect(focused.foreground).toEqual(rest.foreground)
      expect(focused.background).toEqual(
        valued.terminal.styleAt(0, 0).background,
      )
    })

    it('plain tab changes focus, not inserted', () => {
      const input = new Input({value: 'hello'})
      const t = testRender(input, {width: 30, height: 1})
      t.sendKey('tab')
      expect(input.value).toBe('hello')
    })

    it('ctrl+tab does not change focus and is sent to input', () => {
      const input = new Input({value: 'hello', multiline: true})
      const t = testRender(input, {width: 30, height: 3})
      // ctrl+tab goes to the focused input (not handled as focus change)
      // Input doesn't handle ctrl+tab, so value should be unchanged
      t.sendKey('tab', {ctrl: true})
      expect(input.value).toBe('hello')
    })
  })

  describe('format', () => {
    // A simple formatter that colors keywords red
    function colorKeywords(text: string): string {
      return text.replace(
        /\b(const|let|var|function|return)\b/g,
        '\x1b[31m$1\x1b[0m',
      )
    }

    it('applies format styles to rendered text', () => {
      const input = new Input({
        value: 'const x = 1',
        format: colorKeywords,
      })
      const t = testRender(input, {width: 20, height: 1})
      // 'const' should be red (foreground color)
      const constStyle = t.terminal.styleAt(0, 0)
      expect(constStyle.foreground).toBe('red')
      // 'x' should not have red foreground
      const xStyle = t.terminal.styleAt(6, 0)
      expect(xStyle.foreground).not.toBe('red')
    })

    it('renders formatted text correctly', () => {
      const input = new Input({
        value: 'const x = 1',
        format: colorKeywords,
      })
      const t = testRender(input, {width: 20, height: 1})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('applies format styles to multiline text', () => {
      const input = new Input({
        value: 'const x = 1\nlet y = 2',
        multiline: true,
        format: colorKeywords,
      })
      const t = testRender(input, {width: 20, height: 3})
      // 'const' on line 0 should be red
      expect(t.terminal.styleAt(0, 0).foreground).toBe('red')
      // 'let' on line 1 should be red
      expect(t.terminal.styleAt(0, 1).foreground).toBe('red')
      // 'x' on line 0 should not be red
      expect(t.terminal.styleAt(6, 0).foreground).not.toBe('red')
    })

    it('works with empty value', () => {
      const input = new Input({
        value: '',
        format: colorKeywords,
        placeholder: 'type here',
      })
      const t = testRender(input, {width: 20, height: 1})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('preserves cursor styling with format', () => {
      const input = new Input({
        value: 'const',
        format: colorKeywords,
      })
      const t = testRender(input, {width: 20, height: 1})
      // cursor is at position 5 (after 'const'), should have underline
      const cursorStyle = t.terminal.styleAt(5, 0)
      expect(cursorStyle.underline).toBe(true)
    })

    it('updates format when value changes', () => {
      const input = new Input({
        value: 'hello',
        format: colorKeywords,
      })
      const t = testRender(input, {width: 20, height: 1})
      // 'hello' has no keywords, should not be red
      expect(t.terminal.styleAt(0, 0).foreground).not.toBe('red')

      input.value = 'const x'
      t.render()
      // now 'const' should be red
      expect(t.terminal.styleAt(0, 0).foreground).toBe('red')
    })
  })
})
