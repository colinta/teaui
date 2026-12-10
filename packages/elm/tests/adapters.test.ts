import {describe, expect, it} from 'vitest'
import {Canvas, Grid, ScrollableList, Table} from '@teaui/core'
import {mountHost, settle, text} from './harness.js'

describe('adapters', () => {
  describe('elm-table', () => {
    const columns = [
      {key: 'name', title: 'Name'},
      {key: 'size', title: 'Size', align: 'right'},
    ]

    it('shows formatted cells by column key', () => {
      const h = mountHost({width: 24, height: 5})
      h.render({
        t: 'elm-table',
        id: 'table',
        p: {
          columns,
          rows: [
            {name: 'core', size: '12k'},
            {name: 'elm', size: '3k'},
          ],
        },
      })
      expect(h.view('table')).toBeInstanceOf(Table)
      expect(h.text()).toMatchSnapshot()
    })

    it('updates rows', () => {
      const h = mountHost({width: 24, height: 5})
      const table = (rows: Record<string, string>[]) =>
        h.render({t: 'elm-table', p: {columns, rows}})
      table([{name: 'one', size: '1'}])
      table([{name: 'two', size: '2'}])
      expect(h.text()).toContain('two')
      expect(h.text()).not.toContain('one')
    })

    it('reports the selected row index', async () => {
      const h = mountHost({width: 24, height: 5})
      h.render({
        t: 'elm-table',
        id: 'table',
        p: {columns, rows: [{name: 'a'}, {name: 'b'}]},
        on: ['onSelect'],
      })
      h.root.screen!.requestFocus(h.view('table'))
      h.t.sendKey('down')
      h.t.sendKey('return')
      await settle()
      const event = h.sent.flatMap(message => message.events).at(-1)
      expect(event?.name).toBe('onSelect')
      expect(event?.args).toEqual([{name: 'b'}, 1])
    })
  })

  describe('elm-list', () => {
    it('shows one item per child, and follows the children', () => {
      const h = mountHost({width: 12, height: 4})
      const list = (items: string[]) =>
        h.render({
          t: 'elm-list',
          id: 'list',
          p: {},
          c: items.map(item => text(item)),
        })
      list(['one', 'two'])
      expect(h.view('list')).toBeInstanceOf(ScrollableList)
      expect(h.text()).toContain('one')
      expect(h.text()).toContain('two')

      list(['one', 'two', 'three'])
      expect(h.text()).toContain('three')

      list(['only'])
      expect(h.text()).toContain('only')
      expect(h.text()).not.toContain('two')
    })
  })

  describe('elm-tree', () => {
    const item = (label: string, items: object[] = []) => ({
      t: 'elm-tree-item',
      c: [text(label), ...items],
    })

    it('shows the title and top-level items, and expands on click', () => {
      const h = mountHost({width: 20, height: 5})
      h.render({
        t: 'elm-tree',
        p: {},
        c: [text('Files'), item('src', [item('main.ts')]), item('README')],
      })
      expect(h.text()).toMatchSnapshot('collapsed')
      expect(h.text()).not.toContain('main.ts')

      h.t.sendMouse('mouse.button.down', {x: 0, y: 1})
      h.t.sendMouse('mouse.button.up', {x: 0, y: 1})
      expect(h.text()).toMatchSnapshot('expanded')
      expect(h.text()).toContain('main.ts')
    })
  })

  describe('elm-canvas', () => {
    it('replays drawing operations', () => {
      const h = mountHost({width: 4, height: 2})
      h.render({
        t: 'elm-canvas',
        id: 'canvas',
        p: {
          ops: [
            ['line', 0, 0, 7, 0],
            ['set', 0, 7],
          ],
        },
      })
      expect(h.view('canvas')).toBeInstanceOf(Canvas)
      expect(h.text()).toMatchSnapshot()
    })
  })

  describe('charts', () => {
    it('draws a bar chart from points and labels', () => {
      const h = mountHost({width: 24, height: 8})
      h.render({
        t: 'tui-plot',
        p: {},
        c: [
          {
            t: 'elm-bar-chart',
            p: {
              data: [
                [0, 3],
                [1, 5],
                [2, 1],
              ],
              xLabels: ['a', 'b', 'c'],
            },
          },
        ],
      })
      expect(h.text()).toMatchSnapshot()
    })

    it('draws a line chart', () => {
      const h = mountHost({width: 24, height: 8})
      h.render({
        t: 'tui-plot',
        p: {},
        c: [
          {
            t: 'elm-line-chart',
            p: {
              data: [
                [0, 0],
                [1, 2],
                [2, 4],
              ],
            },
          },
        ],
      })
      expect(h.text()).toMatchSnapshot()
    })
  })

  describe('tui-grid', () => {
    it('configures columns by position', () => {
      const h = mountHost({width: 20, height: 5})
      const grid = (columns: object[]) =>
        h.render({
          t: 'tui-grid',
          id: 'grid',
          p: {columns},
          c: [
            {t: 'tui-grid-row', c: [text('a'), text('1')]},
            {t: 'tui-grid-row', c: [text('bb'), text('22')]},
          ],
        })
      grid([{}, {align: 'right', width: 6}])
      const view = h.view<Grid>('grid')
      expect(view.columns).toEqual([{}, {align: 'right', width: 6}])
      expect(h.text()).toMatchSnapshot()

      grid([{align: 'center'}])
      expect(view.columns).toEqual([{align: 'center'}, {}])
    })
  })

  describe('tui-input formatStyle', () => {
    it('draws the text in the style, without changing the value', () => {
      const h = mountHost({width: 12, height: 1})
      h.render({
        t: 'tui-input',
        id: 'input',
        p: {value: 'styled', formatStyle: {$teaui: 'style', bold: true}},
      })
      expect(h.text()).toBe('styled')
      expect(h.t.terminal.styleOf('styled')?.bold).toBe(true)
      expect(h.input('input').value).toBe('styled')
    })
  })

  describe('tui-plot yLabelFormat', () => {
    it('formats and hides y-axis labels', () => {
      const h = mountHost({width: 24, height: 6})
      h.render({
        t: 'tui-plot',
        p: {
          yLabelFormat: {decimals: 1, hideBelow: 2, prefix: '$', suffix: 'k'},
        },
        c: [
          {
            t: 'elm-bar-chart',
            p: {
              data: [
                [0, 1],
                [1, 4],
              ],
            },
          },
        ],
      })
      const text = h.text()
      expect(text).toContain('$4.0k')
      expect(text).not.toContain('$1.0k')
      expect(text).not.toMatch(/\$0/)
    })
  })

  describe('props that need children', () => {
    it("applies a new Page's activeIndex once its sections are added", () => {
      const h = mountHost({width: 20, height: 4})
      h.render({
        t: 'tui-page',
        p: {activeIndex: 1},
        c: [
          {t: 'tui-page-section', p: {title: 'One'}, c: [text('first page')]},
          {t: 'tui-page-section', p: {title: 'Two'}, c: [text('second page')]},
        ],
      })
      h.t.tick(1000)
      h.t.render()
      expect(h.text()).toContain('second page')
    })
  })
})
