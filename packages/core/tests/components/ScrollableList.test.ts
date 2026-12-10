import {describe, expect, it} from 'vitest'
import {ScrollableList} from '../../lib/components/ScrollableList.js'
import {Text} from '../../lib/components/Text.js'
import {testRender} from '../../lib/TestScreen.js'

const DATA = Array.from({length: 20}, (_, index) => `Item ${index + 1}`)

function scrollDown(t: ReturnType<typeof testRender>, count: number) {
  for (let index = 0; index < count; index++) {
    t.sendMouse('mouse.wheel.down', {x: 2, y: 2})
  }
}

describe('ScrollableList', () => {
  it('scrolls rows created by renderItem', () => {
    const list = new ScrollableList({
      data: DATA,
      renderItem: item => new Text({text: item}),
    })
    const t = testRender(list, {width: 12, height: 4})
    expect(t.terminal.textContent()).toMatchSnapshot()

    scrollDown(t, 3)
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('keeps and scrolls off-screen rows provided as children', () => {
    // Without renderItem, rows are the children (this is how the React
    // reconciler supplies them).
    const list = new ScrollableList({data: DATA})
    for (const item of DATA) {
      list.add(new Text({text: item}))
    }
    const t = testRender(list, {width: 12, height: 4})
    expect(t.terminal.textContent()).toMatchSnapshot()
    expect(list.children).toHaveLength(DATA.length)

    scrollDown(t, 3)
    expect(t.terminal.textContent()).toMatchSnapshot()
    expect(list.children).toHaveLength(DATA.length)

    scrollDown(t, 50)
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  describe('update', () => {
    function rows(count: number) {
      return Array.from({length: count}, (_, index) => `Row ${index + 1}`)
    }

    it('shows rows added to data', () => {
      const list = new ScrollableList({
        data: rows(2),
        renderItem: item => new Text({text: item}),
      })
      const t = testRender(list, {width: 12, height: 4})
      list.update({data: rows(3), renderItem: item => new Text({text: item})})
      t.render()
      expect(t.terminal.textContent()).toContain('Row 3')
    })

    it('shows children added with data, when rows are the children', () => {
      const list = new ScrollableList({data: rows(2)})
      for (const item of rows(2)) {
        list.add(new Text({text: item}))
      }
      const t = testRender(list, {width: 12, height: 4})

      list.add(new Text({text: 'Row 3'}))
      list.update({data: rows(3)})
      t.render()
      expect(t.terminal.textContent()).toContain('Row 3')
    })

    it('stops showing rows removed from data', () => {
      const renderItem = (item: string) => new Text({text: item})
      const list = new ScrollableList({data: rows(3), renderItem})
      const t = testRender(list, {width: 12, height: 4})
      list.update({data: rows(1), renderItem})
      t.render()
      expect(t.terminal.textContent()).toContain('Row 1')
      expect(t.terminal.textContent()).not.toContain('Row 2')
    })

    it('shows replaced items', () => {
      const renderItem = (item: string) => new Text({text: item})
      const list = new ScrollableList({data: ['old'], renderItem})
      const t = testRender(list, {width: 12, height: 4})
      list.update({data: ['new'], renderItem})
      t.render()
      expect(t.terminal.textContent()).toContain('new')
      expect(t.terminal.textContent()).not.toContain('old')
    })

    it('keeps its rows when the data is the same array', () => {
      const data = rows(3)
      let renders = 0
      const renderItem = (item: string) => {
        renders += 1
        return new Text({text: item})
      }
      const list = new ScrollableList({data, renderItem})
      const t = testRender(list, {width: 12, height: 4})
      const before = renders
      list.update({data, renderItem})
      t.render()
      expect(renders).toBe(before)
    })

    it('puts keepAtBottom and showScrollbars back to their defaults when they are missing', () => {
      const data = rows(20)
      const renderItem = (item: string) => new Text({text: item})
      const list = new ScrollableList({
        data,
        renderItem,
        keepAtBottom: true,
        showScrollbars: false,
      })
      const t = testRender(list, {width: 12, height: 4})
      // at the bottom, without a scrollbar
      expect(t.terminal.textContent()).toContain('Row 20')
      expect(t.terminal.textContent()).not.toContain('█')

      list.update({data: rows(21), renderItem})
      t.render()
      // no longer kept at the bottom, and the scrollbar is back
      expect(t.terminal.textContent()).not.toContain('Row 21')
      expect(t.terminal.textContent()).toMatch(/[█▐▌│]/)
    })
  })
})
