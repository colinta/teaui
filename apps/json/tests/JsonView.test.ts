import {describe, it, expect, vi} from 'vitest'
import {Size, testRender} from '@teaui/core'
import {JsonView} from '../lib/JsonView.js'

const DOC = {
  id: 'workpad_01',
  environment: null,
  count: 2,
  ok: true,
  sections: {
    plan: [],
    note: [{id: 'entry_1'}, {id: 'entry_2'}],
  },
}

function render(
  props: Partial<ConstructorParameters<typeof JsonView>[0]> = {},
  size = {width: 50, height: 20},
) {
  const view = new JsonView({value: DOC, ...props})
  const t = testRender(view, size)
  return {view, t}
}

function rowOf(text: string, content: string) {
  return text.split('\n').findIndex(line => line.includes(content))
}

describe('JsonView', () => {
  it('renders the expanded document', () => {
    const {t} = render()
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('collapses nodes at the initial depth', () => {
    const {t} = render({depth: 1})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders primitives and empty containers', () => {
    expect(
      testRender(new JsonView({value: 'hi'}), {
        width: 20,
        height: 3,
      }).terminal.textContent(),
    ).toMatchSnapshot()
    expect(
      testRender(new JsonView({value: []}), {
        width: 20,
        height: 3,
      }).terminal.textContent(),
    ).toMatchSnapshot()
  })

  it('truncates long lines with an ellipsis', () => {
    const {t} = render({value: {long: 'x'.repeat(60)}}, {width: 20, height: 4})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('reports its natural height (header + lines)', () => {
    const {view} = render()
    // 1 header + 17 lines
    expect(view.naturalSize(new Size(50, 100)).height).toBe(18)
  })

  it('folds when clicking the toggle', () => {
    const {t} = render()
    const row = rowOf(t.terminal.textContent(), '"sections"')
    t.sendMouse('mouse.button.down', {x: 2, y: row})
    t.sendMouse('mouse.button.up', {x: 2, y: row})
    expect(t.terminal.textContent()).toContain('"sections": {… 2 keys}')
    expect(t.terminal.textContent()).not.toContain('"plan"')

    t.sendMouse('mouse.button.down', {x: 2, y: row})
    t.sendMouse('mouse.button.up', {x: 2, y: row})
    expect(t.terminal.textContent()).toContain('"plan": []')
  })

  it('builds a jq filter when clicking a key', () => {
    const onSelect = vi.fn()
    const {t, view} = render({onSelect})
    const text = t.terminal.textContent()
    const row = text
      .split('\n')
      .findIndex(line => line.includes('"id": "entry_1"'))
    const x = text.split('\n')[row].indexOf('"id"')
    t.sendMouse('mouse.button.down', {x, y: row})
    t.sendMouse('mouse.button.up', {x, y: row})

    expect(onSelect).toHaveBeenCalledWith(['sections', 'note', 0, 'id'])
    expect(view.jqCommand).toBe("jq -r '.sections.note[].id'")
    expect(t.terminal.textContent().split('\n')[0]).toContain(
      "jq -r '.sections.note[].id'",
    )
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('highlights every node matched by the filter', () => {
    const {t} = render()
    const text = t.terminal.textContent()
    const row = rowOf(text, '"id": "entry_1"')
    const x = text.split('\n')[row].indexOf('"id"')
    t.sendMouse('mouse.button.down', {x, y: row})
    t.sendMouse('mouse.button.up', {x, y: row})

    const lines = t.terminal.textContent().split('\n')
    const first = lines.findIndex(line => line.includes('"id": "entry_1"'))
    const second = lines.findIndex(line => line.includes('"id": "entry_2"'))
    const top = lines.findIndex(line => line.includes('"id": "workpad_01"'))
    const xOf = (y: number) => lines[y].indexOf('"id"')
    expect(t.terminal.styleAt(xOf(first), first)?.underline).toBe(true)
    expect(t.terminal.styleAt(xOf(second), second)?.underline).toBe(true)
    expect(t.terminal.styleAt(xOf(top), top)?.underline).toBeFalsy()
  })

  it('navigates and folds with the keyboard', () => {
    const {t, view} = render()
    t.sendKey('down') // "id"
    t.sendKey('return')
    expect(view.jqCommand).toBe("jq -r '.id'")

    t.sendKey('escape')
    expect(view.jqCommand).toBeUndefined()

    t.sendKey('end') // closing brace of root
    t.sendKey('left') // jump to the opening line
    t.sendKey('left') // collapse root
    expect(t.terminal.textContent()).toContain('▸ {… 5 keys}')
    t.sendKey('right')
    expect(t.terminal.textContent()).toContain('"sections": {')
  })

  it('collapses the parent with left from a child', () => {
    const {t} = render()
    t.sendKey('down')
    t.sendKey('left') // go to root
    t.sendKey('space') // collapse root
    expect(t.terminal.textContent()).toContain('▸ {… 5 keys}')
  })

  it('calls onExit on q, and on escape without a selection', () => {
    const onExit = vi.fn()
    const {t} = render({onExit})
    t.sendKey('q')
    t.sendKey('escape')
    expect(onExit).toHaveBeenCalledTimes(2)
  })

  it('scrolls with the mouse wheel and keeps the cursor visible', () => {
    const {t} = render({}, {width: 50, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot()
    t.sendMouse('mouse.wheel.down', {x: 1, y: 2})
    expect(t.terminal.textContent()).toMatchSnapshot()

    t.sendKey('end')
    expect(t.terminal.textContent().trimEnd().split('\n').at(-1)).toBe('  }')
  })
})
