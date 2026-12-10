import {afterEach, describe, it, expect, vi} from 'vitest'
import {testRender} from '../../lib/TestScreen.js'
import {Size} from '../../lib/geometry.js'
import {Form, Picker} from '../../lib/components/index.js'

const CHOICES: [string, string][] = [
  ['Apple', 'apple'],
  ['Apricot', 'apricot'],
  ['Banana', 'banana'],
  ['Blueberry', 'blueberry'],
  ['Cherry', 'cherry'],
  ['Coconut', 'coconut'],
]

const SIZE = {width: 20, height: 8}

function click(t: ReturnType<typeof testRender>, x: number, y: number) {
  t.sendMouse('mouse.button.down', {x, y})
  t.sendMouse('mouse.button.up', {x, y})
}

function cursorLine(t: ReturnType<typeof testRender>) {
  return t.terminal
    .textContent()
    .split('\n')
    .find(line => line.startsWith('›'))
    ?.replace(/[\s█]+$/, '')
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Picker', () => {
  describe('rendering', () => {
    it('renders single selection without markers', () => {
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders single selection with a selected value', () => {
      const t = testRender(
        new Picker({choices: CHOICES, selected: 'banana'}),
        SIZE,
      )
      expect(t.terminal.textContent()).toMatchSnapshot()
      expect(cursorLine(t)).toBe('› ⦿ Banana')
    })

    it('renders multiple selection with checkboxes', () => {
      const t = testRender(
        new Picker({
          choices: CHOICES,
          multiple: true,
          selected: ['apricot', 'cherry'],
        }),
        SIZE,
      )
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders multi-line labels', () => {
      const t = testRender(
        new Picker({
          choices: [
            ['One\nfirst', 1],
            ['Two\nsecond', 2],
          ],
        }),
        SIZE,
      )
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders the filter placeholder', () => {
      const t = testRender(
        new Picker({choices: CHOICES, filterable: true}),
        SIZE,
      )
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders a scrollbar when the choices do not fit', () => {
      const t = testRender(new Picker({choices: CHOICES}), {
        width: 20,
        height: 3,
      })
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('renders an empty picker', () => {
      const t = testRender(new Picker({choices: []}), SIZE)
      expect(t.terminal.textContent()).toContain('No choices')
    })

    it('highlights the cursor row with the hover background', () => {
      const picker = new Picker({choices: CHOICES})
      const t = testRender(picker, SIZE)
      expect(t.terminal.styleOf('Apple')?.background).toEqual(
        t.terminal.styleAt(19, 0).background,
      )
      expect(t.terminal.styleOf('Apple')?.bold).toBe(true)
      expect(t.terminal.styleOf('Banana')?.bold).toBeFalsy()
    })

    it('uses its natural size', () => {
      const picker = new Picker({choices: CHOICES, selected: 'apple'})
      // "› ⦿ Blueberry" is the widest row
      expect(picker.naturalSize(new Size(80, 20))).toEqual(new Size(13, 6))
      // the scrollbar takes one more column
      expect(picker.naturalSize(new Size(80, 4))).toEqual(new Size(14, 4))
      const filterable = new Picker({choices: CHOICES, filterable: true})
      // "/ Type to filter" is wider than the choices
      expect(filterable.naturalSize(new Size(80, 20))).toEqual(new Size(16, 7))
    })

    it('is dimmed when disabled', () => {
      const t = testRender(
        new Picker({choices: CHOICES, isEnabled: false}),
        SIZE,
      )
      expect(t.terminal.styleOf('Banana')?.dim).toBe(true)
    })
  })

  describe('keyboard', () => {
    it('moves the cursor with up and down', () => {
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('down')
      t.sendKey('down')
      expect(cursorLine(t)).toBe('› Banana')
      t.sendKey('up')
      expect(cursorLine(t)).toBe('› Apricot')
    })

    it('wraps around at the ends', () => {
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('up')
      expect(cursorLine(t)).toBe('› Coconut')
      t.sendKey('down')
      expect(cursorLine(t)).toBe('› Apple')
    })

    it('stops at the ends when wrapAround is false', () => {
      const t = testRender(
        new Picker({choices: CHOICES, wrapAround: false}),
        SIZE,
      )
      t.sendKey('up')
      expect(cursorLine(t)).toBe('› Apple')
      for (let i = 0; i < 10; i++) {
        t.sendKey('down')
      }
      expect(cursorLine(t)).toBe('› Coconut')
    })

    it('submits the cursor value with return', () => {
      const onSubmit = vi.fn()
      const t = testRender(new Picker({choices: CHOICES, onSubmit}), SIZE)
      t.sendKey('down')
      t.sendKey('return')
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith('apricot')
      expect(cursorLine(t)).toBe('› ⦿ Apricot')
    })

    it('toggles with space and submits all values in multiple mode', () => {
      const onSubmit = vi.fn()
      const picker = new Picker({
        choices: CHOICES,
        multiple: true,
        selected: ['cherry'],
        onSubmit,
      })
      const t = testRender(picker, SIZE)
      t.sendKey('space')
      t.sendKey('down')
      t.sendKey('down')
      t.sendKey('space')
      expect(t.terminal.textContent()).toMatchSnapshot()

      t.sendKey('return')
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith([
        'apple',
        'banana',
        'cherry',
      ])
      expect(picker.selected).toEqual(['apple', 'banana', 'cherry'])
    })

    it('scrolls to keep the cursor visible', () => {
      const t = testRender(new Picker({choices: CHOICES}), {
        width: 20,
        height: 3,
      })
      t.sendKey('down')
      t.sendKey('down')
      t.sendKey('down')
      expect(cursorLine(t)).toBe('› Blueberry')
      expect(t.terminal.textContent()).toMatchSnapshot()

      t.sendKey('down')
      t.sendKey('down')
      t.sendKey('down')
      expect(cursorLine(t)).toBe('› Apple')
      expect(t.terminal.textContent()).not.toContain('Coconut')
    })

    it('ignores keys when disabled', () => {
      const onSubmit = vi.fn()
      const t = testRender(
        new Picker({choices: CHOICES, isEnabled: false, onSubmit}),
        SIZE,
      )
      t.sendKey('down')
      t.sendKey('return')
      expect(onSubmit).not.toHaveBeenCalled()
      expect(cursorLine(t)).toBe('› Apple')
    })
  })

  describe('type-ahead', () => {
    function mockNow(start = 10_000) {
      let now = start
      vi.spyOn(Date, 'now').mockImplementation(() => now)
      return (ms: number) => {
        now += ms
      }
    }

    it('jumps to the first choice starting with the typed letters', () => {
      mockNow()
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('c')
      expect(cursorLine(t)).toBe('› Cherry')
      t.sendKey('o')
      expect(cursorLine(t)).toBe('› Coconut')
    })

    it('matches case-insensitively', () => {
      mockNow()
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('B', {shift: true})
      expect(cursorLine(t)).toBe('› Banana')
    })

    it('cycles through choices when the same letter is repeated', () => {
      mockNow()
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('b')
      expect(cursorLine(t)).toBe('› Banana')
      t.sendKey('b')
      expect(cursorLine(t)).toBe('› Blueberry')
      t.sendKey('b')
      expect(cursorLine(t)).toBe('› Banana')
    })

    it('resets the typed letters after a one second pause', () => {
      const advance = mockNow()
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('a')
      t.sendKey('p')
      t.sendKey('r')
      expect(cursorLine(t)).toBe('› Apricot')

      advance(999)
      t.sendKey('x')
      expect(cursorLine(t)).toBe('› Apricot')

      advance(1001)
      t.sendKey('c')
      expect(cursorLine(t)).toBe('› Cherry')
    })

    it('continues a type-ahead with a space', () => {
      mockNow()
      const t = testRender(
        new Picker({
          choices: [
            ['New Jersey', 'nj'],
            ['New York', 'ny'],
            ['Newark', 'newark'],
          ],
        }),
        SIZE,
      )
      for (const key of ['n', 'e', 'w', 'space', 'y'] as const) {
        t.sendKey(key)
      }
      expect(cursorLine(t)).toBe('› New York')
    })

    it('ignores a space that does not continue a type-ahead', () => {
      mockNow()
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendKey('down')
      t.sendKey('space')
      expect(cursorLine(t)).toBe('› Apricot')
    })
  })

  describe('filtering', () => {
    it('filters the choices as the query is typed', () => {
      const t = testRender(
        new Picker({choices: CHOICES, filterable: true}),
        SIZE,
      )
      t.sendKey('down')
      t.sendKey('e')
      t.sendKey('r')
      expect(t.terminal.textContent()).toMatchSnapshot()
      expect(cursorLine(t)).toBe('› Blueberry')
    })

    it('edits the query with backspace and escape', () => {
      const t = testRender(
        new Picker({choices: CHOICES, filterable: true}),
        SIZE,
      )
      t.sendKey('c')
      t.sendKey('o')
      expect(t.terminal.textContent()).not.toContain('Cherry')
      t.sendKey('backspace')
      expect(t.terminal.textContent()).toContain('Cherry')
      t.sendKey('escape')
      expect(t.terminal.textContent()).toContain('Type to filter')
      expect(t.terminal.textContent()).toContain('Apple')
    })

    it('appends pasted text to the query', () => {
      const t = testRender(
        new Picker({choices: CHOICES, filterable: true}),
        SIZE,
      )
      t.sendPaste('nut')
      expect(cursorLine(t)).toBe('› Coconut')
      expect(t.terminal.textContent()).not.toContain('Apple')
    })

    it('shows a message when nothing matches', () => {
      const onSubmit = vi.fn()
      const t = testRender(
        new Picker({choices: CHOICES, filterable: true, onSubmit}),
        SIZE,
      )
      t.sendKey('z')
      expect(t.terminal.textContent()).toContain('No matches')
      t.sendKey('return')
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('uses a custom filter', () => {
      const t = testRender(
        new Picker({
          choices: CHOICES,
          filterable: true,
          filter: (query, label) => label.startsWith(query.toUpperCase()),
        }),
        SIZE,
      )
      t.sendKey('b')
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('adds spaces to the query in single mode', () => {
      const t = testRender(
        new Picker({
          choices: [
            ['New York', 'ny'],
            ['Newark', 'newark'],
          ],
          filterable: true,
        }),
        SIZE,
      )
      t.sendKey('w')
      t.sendKey('space')
      expect(t.terminal.textContent()).not.toContain('Newark')
      expect(cursorLine(t)).toBe('› New York')
    })

    it('toggles with space, and keeps hidden selections, in multiple mode', () => {
      const onSubmit = vi.fn()
      const t = testRender(
        new Picker({
          choices: CHOICES,
          multiple: true,
          selected: ['apple'],
          filterable: true,
          onSubmit,
        }),
        SIZE,
      )
      t.sendKey('c')
      t.sendKey('h')
      t.sendKey('space')
      expect(cursorLine(t)).toBe('› ☑ Cherry')
      t.sendKey('return')
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith(['apple', 'cherry'])
    })
  })

  describe('mouse', () => {
    it('moves the cursor when the mouse moves', () => {
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendMouse('mouse.move.in', {x: 4, y: 3})
      expect(cursorLine(t)).toBe('› Blueberry')
      t.sendMouse('mouse.move.in', {x: 4, y: 1})
      expect(cursorLine(t)).toBe('› Apricot')
    })

    it('keyboard moves from the mouse position', () => {
      const t = testRender(new Picker({choices: CHOICES}), SIZE)
      t.sendMouse('mouse.move.in', {x: 4, y: 3})
      t.sendKey('down')
      expect(cursorLine(t)).toBe('› Cherry')
    })

    it('submits the clicked choice', () => {
      const onSubmit = vi.fn()
      const t = testRender(new Picker({choices: CHOICES, onSubmit}), SIZE)
      click(t, 4, 2)
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith('banana')
      expect(cursorLine(t)).toBe('› ⦿ Banana')
    })

    it('toggles the clicked choice in multiple mode', () => {
      const onSubmit = vi.fn()
      const picker = new Picker({choices: CHOICES, multiple: true, onSubmit})
      const t = testRender(picker, SIZE)
      click(t, 4, 2)
      click(t, 4, 4)
      click(t, 4, 2)
      expect(onSubmit).not.toHaveBeenCalled()
      expect(picker.selected).toEqual(['cherry'])
      expect(cursorLine(t)).toBe('› ☐ Banana')
    })

    it('maps rows below the filter query', () => {
      const onSubmit = vi.fn()
      const t = testRender(
        new Picker({choices: CHOICES, filterable: true, onSubmit}),
        SIZE,
      )
      click(t, 4, 0)
      expect(onSubmit).not.toHaveBeenCalled()
      click(t, 4, 1)
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith('apple')
    })

    it('maps multi-line rows', () => {
      const onSubmit = vi.fn()
      const t = testRender(
        new Picker({
          choices: [
            ['One\nfirst', 1],
            ['Two\nsecond', 2],
          ],
          onSubmit,
        }),
        SIZE,
      )
      click(t, 4, 3)
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith(2)
    })

    it('scrolls with the wheel without moving the cursor', () => {
      const t = testRender(new Picker({choices: CHOICES}), {
        width: 20,
        height: 3,
      })
      t.sendMouse('mouse.wheel.down', {x: 4, y: 1})
      t.sendMouse('mouse.wheel.down', {x: 4, y: 1})
      expect(t.terminal.textContent()).toMatchSnapshot()
      expect(cursorLine(t)).toBeUndefined()

      for (let i = 0; i < 10; i++) {
        t.sendMouse('mouse.wheel.down', {x: 4, y: 1})
      }
      expect(t.terminal.textContent()).toContain('Coconut')

      t.sendMouse('mouse.move.in', {x: 4, y: 2})
      expect(cursorLine(t)).toBe('› Coconut')
    })

    it('ignores the scrollbar column', () => {
      const onSubmit = vi.fn()
      const t = testRender(new Picker({choices: CHOICES, onSubmit}), {
        width: 20,
        height: 3,
      })
      click(t, 19, 1)
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  describe('updates', () => {
    it('keeps the selection and cursor when the choices change', () => {
      const picker = new Picker({
        choices: CHOICES,
        multiple: true,
        selected: ['banana'],
      })
      const t = testRender(picker, SIZE)
      t.sendKey('down')
      t.sendKey('down')
      t.sendKey('down')
      picker.choices = [['Durian', 'durian'], ...CHOICES]
      t.render()
      expect(cursorLine(t)).toBe('› ☐ Blueberry')
      expect(picker.selected).toEqual(['banana'])
    })

    it('only resets toggles when the selected prop changes', () => {
      const picker = new Picker({
        choices: CHOICES,
        multiple: true,
        selected: ['banana'],
      })
      const t = testRender(picker, SIZE)
      t.sendKey('space')
      picker.update({choices: CHOICES, selected: ['banana']})
      expect(picker.selected).toEqual(['apple', 'banana'])

      picker.update({choices: CHOICES, selected: ['cherry']})
      t.render()
      expect(picker.selected).toEqual(['cherry'])
    })

    it('moves the cursor to a newly selected value in single mode', () => {
      const picker = new Picker({choices: CHOICES})
      const t = testRender(picker, SIZE)
      picker.selected = 'cherry'
      t.render()
      expect(cursorLine(t)).toBe('› ⦿ Cherry')
    })
  })

  describe('form', () => {
    it('reports a single value', () => {
      const picker = new Picker({
        choices: CHOICES,
        formName: 'fruit',
        selected: 'banana',
      })
      expect(picker.formData()).toEqual([
        {name: 'fruit', type: 'string', value: 'banana'},
      ])
      expect(new Picker({choices: CHOICES, formName: 'x'}).formData()).toEqual(
        [],
      )
    })

    it('reports multiple values as one array', () => {
      const picker = new Picker({
        choices: CHOICES,
        multiple: true,
        formName: 'fruits',
        selected: [],
      })
      expect(picker.formData()).toEqual([
        {name: 'fruits', type: 'string[]', value: []},
      ])
    })

    it('is submitted with its form', async () => {
      let submitted: unknown
      const picker = new Picker({
        choices: CHOICES,
        formName: 'fruit',
      })
      const form = new Form({
        children: [picker],
        onSubmit: data => {
          submitted = data
          return undefined
        },
      })
      const t = testRender(form, SIZE)
      t.sendKey('down')
      t.sendKey('return')
      await form.submit()
      expect(submitted).toEqual([
        {name: 'fruit', type: 'string', value: 'apricot'},
      ])
    })

    it('draws the error arrow when invalid', () => {
      const picker = new Picker({choices: CHOICES, formName: 'fruit'})
      const form = new Form({
        children: [picker],
        onValidate: () => [{name: 'fruit', message: 'Pick one'}],
      })
      const t = testRender(form, {width: 20, height: 10})
      void form.submit()
      t.render()
      expect(t.terminal.textContent()).toMatchSnapshot()
    })
  })
})
