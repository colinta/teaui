import {describe, expect, it} from 'vitest'
import {
  createView,
  insertView,
  isRegisteredElement,
  registerElement,
  removeView,
  updateView,
} from '../lib/elements.js'
import {Button} from '../lib/components/Button.js'
import {Log} from '../lib/components/Log.js'
import {Plot} from '../lib/components/Plot.js'
import {Stack} from '../lib/components/Stack.js'
import {Text} from '../lib/components/Text.js'
import {Space} from '../lib/components/Space.js'
import {BarChart} from '../lib/components/charts/BarChart.js'
import {testRender} from '../lib/TestScreen.js'

describe('elements', () => {
  describe('createView', () => {
    it('creates core views by element name, with or without the tui- prefix', () => {
      expect(createView('tui-button', {title: 'ok'})).toBeInstanceOf(Button)
      expect(createView('button', {title: 'ok'})).toBeInstanceOf(Button)
      expect(createView('tui-stack', {})).toBeInstanceOf(Stack)
    })

    it('passes props to the view', () => {
      const t = testRender(createView('tui-button', {title: 'Press me'})!, {
        width: 14,
        height: 3,
      })
      expect(t.terminal.textContent()).toContain('Press me')
    })

    it('returns undefined for names it does not know', () => {
      expect(createView('tui-nope', {})).toBeUndefined()
    })

    it('uses a registered factory, ahead of the built-in table', () => {
      expect(isRegisteredElement('tui-elements-test')).toBe(false)
      registerElement('tui-elements-test', props => new Text(props))
      expect(isRegisteredElement('tui-elements-test')).toBe(true)
      const view = createView('tui-elements-test', {text: 'custom'})
      expect(view).toBeInstanceOf(Text)
      expect((view as Text).text).toBe('custom')
    })

    it('creates charts from their data prop', () => {
      const chart = createView('tui-bar-chart', {
        data: [[0, 1]],
        extract: (row: [number, number]) => row,
      })
      expect(chart).toBeInstanceOf(BarChart)
    })
  })

  describe('updateView', () => {
    it('assigns Log lines from the logs prop', () => {
      const log = createView('tui-log', {})! as Log
      updateView(log, 'tui-log', {logs: [{level: 'info', args: ['hello']}]})
      const t = testRender(log, {width: 20, height: 2})
      expect(t.terminal.textContent()).toContain('hello')
    })

    it('calls update with the props', () => {
      const text = createView('tui-label', {text: 'before'})!
      updateView(text, 'tui-label', {text: 'after'})
      const t = testRender(text, {width: 10, height: 1})
      expect(t.terminal.textContent()).toBe('after')
    })
  })

  describe('insertView', () => {
    function names(stack: Stack) {
      return stack.children.map(child => (child as Text).text)
    }

    it('appends without a before view, and inserts before one', () => {
      const stack = Stack.down()
      const a = new Text({text: 'a'})
      const b = new Text({text: 'b'})
      const c = new Text({text: 'c'})
      insertView(stack, a)
      insertView(stack, c)
      insertView(stack, b, c)
      expect(names(stack)).toEqual(['a', 'b', 'c'])
    })

    it('moves an existing child forward and backward', () => {
      const stack = Stack.down()
      const [a, b, c] = ['a', 'b', 'c'].map(text => new Text({text}))
      for (const view of [a, b, c]) {
        insertView(stack, view)
      }
      // a before c: [b, a, c]
      insertView(stack, a, c)
      expect(names(stack)).toEqual(['b', 'a', 'c'])
      // c before b: [c, b, a]
      insertView(stack, c, b)
      expect(names(stack)).toEqual(['c', 'b', 'a'])
    })

    it('removes children', () => {
      const stack = Stack.down()
      const [a, b] = ['a', 'b'].map(text => new Text({text}))
      insertView(stack, a)
      insertView(stack, b)
      removeView(stack, a)
      expect(names(stack)).toEqual(['b'])
    })

    it('only accepts charts in a Plot', () => {
      const plot = new Plot({})
      expect(() => insertView(plot, new Space())).toThrow(/Chart/)
      const chart = new BarChart([[0, 1]], {extract: row => row as any})
      insertView(plot, chart)
      expect(plot.charts).toEqual([chart])
    })

    it('rejects views that do not accept children', () => {
      expect(() => insertView(new Space() as any, new Space())).toThrow(
        /does not accept children/,
      )
    })
  })
})
