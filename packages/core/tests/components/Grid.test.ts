import {describe, it, expect} from 'vitest'
import {testRender} from '../../lib/TestScreen.js'
import {Grid} from '../../lib/components/Grid.js'
import {Stack} from '../../lib/components/Stack.js'
import {Text} from '../../lib/components/Text.js'
import {Size} from '../../lib/geometry.js'

function cells(...texts: string[]) {
  return texts.map(text => new Text({text}))
}

describe('Grid', () => {
  it('renders plain rows with thin lines', () => {
    const grid = new Grid()
    grid.addRow(cells('a', 'bb', 'ccc'))
    grid.addRow(cells('dddd', 'e', 'f'))
    const t = testRender(grid, {width: 20, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders a single row', () => {
    const grid = new Grid()
    grid.addRow(cells('one', 'two'))
    const t = testRender(grid, {width: 15, height: 3})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders a single header row', () => {
    const grid = new Grid()
    grid.addRow(cells('one', 'two'), 'header')
    const t = testRender(grid, {width: 15, height: 3})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders a header as the first row', () => {
    const grid = new Grid()
    grid.addRow(cells('Name', 'Qty'), 'header')
    grid.addRow(cells('Apples', '3'))
    grid.addRow(cells('Pears', '12'))
    const t = testRender(grid, {width: 20, height: 7})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders a header as the last row', () => {
    const grid = new Grid()
    grid.addRow(cells('Apples', '3'))
    grid.addRow(cells('Total', '3'), 'header')
    const t = testRender(grid, {width: 20, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders headers in the middle and adjacent to each other', () => {
    const grid = new Grid()
    grid.addRow(cells('a', 'b'))
    grid.addRow(cells('H1', 'H1'), 'header')
    grid.addRow(cells('H2', 'H2'), 'header')
    grid.addRow(cells('c', 'd'))
    const t = testRender(grid, {width: 15, height: 9})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('fills in missing cells of short rows, empty rows are one line tall', () => {
    const grid = new Grid()
    grid.addRow(cells('a', 'b', 'c'), 'header')
    grid.addRow(cells('d'))
    grid.addRow([])
    const t = testRender(grid, {width: 20, height: 7})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('sizes rows to their tallest cell', () => {
    const grid = new Grid()
    grid.addRow([
      new Text({text: 'one'}),
      Stack.down([new Text({text: 'two'}), new Text({text: 'lines'})]),
    ])
    const t = testRender(grid, {width: 20, height: 4})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('supports cellPadding', () => {
    const grid = new Grid({cellPadding: 0})
    grid.addRow(cells('a', 'b'), 'header')
    grid.addRow(cells('c', 'd'))
    expect(grid.naturalSize(new Size(80, 80))).toEqual(new Size(5, 5))
    const t = testRender(grid, {width: 10, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot('padding 0')

    grid.cellPadding = 2
    const t2 = testRender(grid, {width: 13, height: 5})
    expect(grid.naturalSize(new Size(80, 80))).toEqual(new Size(13, 5))
    expect(t2.terminal.textContent()).toMatchSnapshot('padding 2')
  })

  it('does not shrink columns by default; the grid is clipped', () => {
    const grid = new Grid()
    grid.addRow(cells('short', 'a much longer column', 'mid column'))
    expect(grid.columns).toEqual([])
    expect(grid.naturalSize(new Size(30, 10)).width).toBe(45)
    const t = testRender(grid, {width: 30, height: 3})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  describe('columns', () => {
    it('setColumn replaces the options at an index', () => {
      const grid = new Grid()
      grid.setColumn(2, {align: 'right'})
      expect(grid.columns).toEqual([{}, {}, {align: 'right'}])
      grid.setColumn(0, {width: 4})
      grid.setColumn(2, {width: 'shrink'})
      expect(grid.columns).toEqual([{width: 4}, {}, {width: 'shrink'}])
      grid.setColumn(0, {})
      expect(grid.columns).toEqual([{}, {}, {width: 'shrink'}])
    })

    it('width: number is a fixed width that truncates cells', () => {
      const grid = new Grid()
      grid.setColumn(1, {width: 6})
      grid.addRow(cells('short', 'a much longer column', 'last'))
      grid.addRow(cells('x', 'y', 'z'))
      expect(grid.naturalSize(new Size(80, 10)).width).toBe(5 + 6 + 4 + 10)
      const t = testRender(grid, {width: 30, height: 5})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('width: shrink only shrinks those columns', () => {
      const grid = new Grid()
      grid.setColumn(1, {width: 'shrink'})
      grid.addRow(cells('short', 'a much longer column', 'mid column'))
      expect(grid.naturalSize(new Size(80, 10)).width).toBe(45)
      // the other columns keep their natural width: 45 - 20 + 7 = 32
      expect(grid.naturalSize(new Size(32, 10)).width).toBe(32)
      expect(grid.naturalSize(new Size(40, 10)).width).toBe(40)
      const t = testRender(grid, {width: 40, height: 3})
      expect(t.terminal.textContent()).toMatchSnapshot()

      // fixed columns alone don't fit: the shrinking column is reduced to zero
      expect(grid.naturalSize(new Size(10, 10)).width).toBe(25)
      const t2 = testRender(grid, {width: 25, height: 3})
      expect(t2.terminal.textContent()).toMatchSnapshot('fixed overflow')
    })

    it('width: shrink shares space, widest columns first', () => {
      const grid = new Grid()
      grid.setColumn(0, {width: 'shrink'})
      grid.setColumn(1, {width: 'shrink'})
      grid.setColumn(2, {width: 'shrink'})
      grid.addRow(cells('short', 'a much longer column', 'mid column'))
      expect(grid.naturalSize(new Size(30, 10)).width).toBe(30)
      const t = testRender(grid, {width: 30, height: 3})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('width: shrink does nothing when the grid fits', () => {
      const grid = new Grid()
      grid.setColumn(1, {width: 'shrink'})
      grid.addRow(cells('a', 'bb'))
      expect(grid.naturalSize(new Size(80, 10)).width).toBe(10)
    })

    it('width: fill takes the extra space', () => {
      const grid = new Grid()
      grid.setColumn(1, {width: 'fill'})
      grid.addRow(cells('a', 'bb', 'c'), 'header')
      grid.addRow(cells('d', 'e', 'f'))
      expect(grid.naturalSize(new Size(20, 10)).width).toBe(20)
      const t = testRender(grid, {width: 20, height: 5})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('width: fill shares extra space, remainder to the leftmost', () => {
      const grid = new Grid()
      grid.setColumn(0, {width: 'fill'})
      grid.setColumn(2, {width: 'fill'})
      grid.addRow(cells('a', 'b', 'c'))
      // overhead 10, naturals 3: 8 extra → 4 each
      const t = testRender(grid, {width: 21, height: 3})
      expect(t.terminal.textContent()).toMatchSnapshot('even')
      // 9 extra → 5, 4
      const t2 = testRender(grid, {width: 22, height: 3})
      expect(t2.terminal.textContent()).toMatchSnapshot('remainder')
    })

    it('width: fill does not grow without finite space or when too wide', () => {
      const grid = new Grid()
      grid.setColumn(0, {width: 'fill'})
      grid.addRow(cells('abc', 'def'))
      expect(grid.naturalSize(new Size(Infinity, 10)).width).toBe(13)
      expect(grid.naturalSize(new Size(8, 10)).width).toBe(13)
    })

    it('align positions cells within the column', () => {
      const grid = new Grid()
      grid.setColumn(0, {align: 'left'})
      grid.setColumn(1, {align: 'center'})
      grid.setColumn(2, {align: 'right'})
      grid.addRow(
        cells('wide cell one', 'wide cell two', 'wide cell three'),
        'header',
      )
      grid.addRow(cells('a', 'b', 'c'))
      grid.addRow(cells('dd', 'ee', 'ff'))
      const t = testRender(grid, {width: 52, height: 7})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    it('align works with fixed and fill widths', () => {
      const grid = new Grid()
      grid.setColumn(0, {width: 8, align: 'right'})
      grid.setColumn(1, {width: 'fill', align: 'center'})
      grid.addRow(cells('abc', 'x'))
      grid.addRow(cells('truncated text', 'yy'))
      const t = testRender(grid, {width: 24, height: 5})
      expect(t.terminal.textContent()).toMatchSnapshot()
    })
  })

  it('hidden cells keep their column slot, hidden rows disappear', () => {
    const grid = new Grid()
    grid.addRow(cells('a', 'b', 'c'))
    const row = grid.addRow(cells('wide cell', 'd', 'e'))
    grid.addRow(cells('f', 'g', 'h'))
    row.children[0].isVisible = false
    const t = testRender(grid, {width: 20, height: 7})
    expect(t.terminal.textContent()).toMatchSnapshot('hidden cell')

    row.isVisible = false
    t.render()
    expect(t.terminal.textContent()).toMatchSnapshot('hidden row')
  })

  it('renders non-row children below the grid', () => {
    const grid = new Grid({children: [new Text({text: 'below'})]})
    grid.addRow(cells('a', 'b'))
    grid.add(new Text({text: 'also below'}))
    expect(grid.naturalSize(new Size(80, 80))).toEqual(new Size(10, 5))
    const t = testRender(grid, {width: 12, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('renders only extra children when there are no rows', () => {
    const grid = new Grid()
    grid.add(new Text({text: 'no rows'}))
    expect(grid.naturalSize(new Size(80, 80))).toEqual(new Size(7, 1))
    const t = testRender(grid, {width: 10, height: 1})
    expect(t.terminal.textContent()).toBe('no rows')
  })

  it('accepts Grid.Row children', () => {
    const grid = new Grid({
      children: [
        new Grid.Row({type: 'header', children: cells('x', 'y')}),
        new Grid.Row({children: cells('1', '2')}),
      ],
    })
    expect(grid.rows.map(row => row.type)).toEqual(['header', 'row'])
    const t = testRender(grid, {width: 10, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it('updates row type and removes rows', () => {
    const grid = new Grid()
    const first = grid.addRow(cells('a', 'b'))
    const second = grid.addRow(cells('c', 'd'))
    const t = testRender(grid, {width: 10, height: 5})
    const before = t.terminal.textContent()

    first.type = 'header'
    expect(first.isHeader).toBe(true)
    t.render()
    expect(t.terminal.textContent()).toMatchSnapshot('first row header')

    first.update({type: 'row'})
    t.render()
    expect(t.terminal.textContent()).toBe(before)

    grid.removeRow(0)
    expect(grid.rows).toEqual([second])
    grid.removeRow(second)
    expect(grid.rows).toEqual([])
    expect(grid.naturalSize(new Size(80, 80))).toEqual(Size.zero)
  })
})
