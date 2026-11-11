import {Container, type Props as ContainerProps} from '../Container.js'
import {Point, Rect, Size} from '../geometry.js'
import {Style} from '../Style.js'
import type {View} from '../View.js'
import type {Viewport} from '../Viewport.js'
import {define} from '../util.js'

export type GridRowType = 'row' | 'header'

/**
 * How wide a column is.
 *
 * - `'natural'` (default): as wide as the widest cell.
 * - `number`: a fixed number of cells; wider cells are truncated.
 * - `'shrink'`: natural width, but gives up width (truncating its cells) when
 *   the grid is wider than the space it is given. The widest shrinking columns
 *   give up space first.
 * - `'fill'`: natural width, plus a share of any extra space when the grid is
 *   given more width than it needs. The grid fills the width available to it.
 */
export type GridDimension = 'natural' | 'shrink' | 'fill' | number

export type GridAlign = 'left' | 'center' | 'right'

export interface GridColumn {
  /**
   * @default 'natural'
   */
  width?: GridDimension
  /**
   * Horizontal alignment of the cells within the column.
   * @default 'left'
   */
  align?: GridAlign
}

interface Props extends ContainerProps {
  /**
   * Horizontal padding (spaces) on the left and right of every cell.
   * @default 1
   */
  cellPadding?: number
}

interface RowProps extends ContainerProps {
  /**
   * Header rows are surrounded by thick lines.
   * @default 'row'
   */
  type?: GridRowType
}

interface GridLayout {
  rows: Row[]
  columnCount: number
  columnWidths: number[]
  rowHeights: number[]
  gridSize: Size
}

const NONE = 0
const LIGHT = 1
const HEAVY = 2
type Weight = typeof NONE | typeof LIGHT | typeof HEAVY

// grid = new Grid()
// grid.addRow([new Text('Name'), new Text('Qty')], 'header')
// grid.addRow([new Text('Apples'), new Text('3')])
//
// grid.add(new Grid.Row({type: 'header', children: […]})) // well behaved
// grid.add(new Text('…')) // rendered below the grid
export class Grid extends Container {
  static Row: typeof Row

  #cellPadding = DEFAULT_CELL_PADDING
  #columns: GridColumn[] = []

  constructor(props: Props = {}) {
    super(props)
    this.#update(props)

    define(this, 'cellPadding', {enumerable: true})
  }

  update(props: Props) {
    this.#update(props)
    super.update(props)
  }

  #update({cellPadding}: Props) {
    this.#cellPadding = Math.max(0, cellPadding ?? DEFAULT_CELL_PADDING)
  }

  /**
   * Options for each column that has been set (or is before one that has);
   * the remaining columns use the defaults.
   */
  get columns(): readonly Readonly<GridColumn>[] {
    return this.#columns
  }

  /**
   * Sets the options of the column at `index`, replacing any existing options.
   * `setColumn(index, {})` restores the defaults.
   */
  setColumn(index: number, options: GridColumn) {
    index = Math.max(0, Math.floor(index))
    while (this.#columns.length < index) {
      this.#columns.push({})
    }
    this.#columns[index] = {...options}
    this.invalidateSize()
  }

  get cellPadding() {
    return this.#cellPadding
  }
  set cellPadding(value: number) {
    value = Math.max(0, value)
    if (value === this.#cellPadding) {
      return
    }
    this.#cellPadding = value
    this.invalidateSize()
  }

  get rows(): Row[] {
    return this.children.filter(child => child instanceof Row)
  }

  addRow(cells: View[], type: GridRowType = 'row'): Row {
    const row = new Row({children: cells, type})
    this.add(row)
    return row
  }

  removeRow(row: Row | number) {
    const rowView = row instanceof Row ? row : this.rows.at(row)
    if (rowView) {
      this.removeChild(rowView)
    }
  }

  /**
   * Non-row children; these are rendered below the grid.
   */
  #extraChildren(): View[] {
    return this.children.filter(
      child =>
        !(child instanceof Row) && child.isVisible && !child.isLayoutMarker,
    )
  }

  #layout(available: Size): GridLayout {
    const rows = this.rows.filter(row => row.isVisible)
    if (!rows.length) {
      return {
        rows,
        columnCount: 0,
        columnWidths: [],
        rowHeights: [],
        gridSize: Size.zero,
      }
    }

    const columnCount = Math.max(1, ...rows.map(row => row.children.length))
    const padding = this.#cellPadding * 2
    const overhead = columnCount * padding + columnCount + 1
    const availableContent = Math.max(0, available.width - overhead)

    const naturalWidths: number[] = Array(columnCount).fill(0)
    // cells may wrap their content up to the available width, but the grid
    // only reserves the space that is needed
    const cellAvailable = new Size(available.width, available.height)
    for (const row of rows) {
      row.children.forEach((cell, index) => {
        if (!cell.isVisible) {
          return
        }
        naturalWidths[index] = Math.max(
          naturalWidths[index],
          cell.naturalSize(cellAvailable).width,
        )
      })
    }
    const columnWidths = this.#resolveWidths(naturalWidths, availableContent)

    const rowHeights = rows.map(row =>
      row.children.reduce((height, cell, index) => {
        if (!cell.isVisible) {
          return height
        }
        const cellSize = cell.naturalSize(
          new Size(columnWidths[index], available.height),
        )
        return Math.max(height, cellSize.height)
      }, MIN_ROW_HEIGHT),
    )

    const gridWidth =
      columnWidths.reduce((sum, width) => sum + width, 0) + overhead
    const gridHeight =
      rowHeights.reduce((sum, height) => sum + height, 0) + rows.length + 1

    return {
      rows,
      columnCount,
      columnWidths,
      rowHeights,
      gridSize: new Size(gridWidth, gridHeight),
    }
  }

  /**
   * Applies each column's `width` to the measured natural widths.
   */
  #resolveWidths(naturalWidths: number[], availableContent: number): number[] {
    const widths = naturalWidths.map((natural, index) => {
      const width = this.#columns[index]?.width
      return typeof width === 'number'
        ? Math.max(0, Math.floor(width))
        : natural
    })
    const indexesOf = (dimension: GridDimension) =>
      widths
        .map((_width, index) => index)
        .filter(index => this.#columns[index]?.width === dimension)
    const total = widths.reduce((sum, width) => sum + width, 0)

    if (total > availableContent) {
      const shrinkable = indexesOf('shrink')
      if (!shrinkable.length) {
        return widths
      }

      // the other columns keep their width, and take priority for the space
      const fixedWidth = total - sum(shrinkable.map(index => widths[index]))
      const shrunk = shrinkColumns(
        shrinkable.map(index => widths[index]),
        Math.max(0, availableContent - fixedWidth),
      )
      shrinkable.forEach((columnIndex, index) => {
        widths[columnIndex] = shrunk[index]
      })
    } else if (total < availableContent && Number.isFinite(availableContent)) {
      const fills = indexesOf('fill')
      if (!fills.length) {
        return widths
      }

      // the leftmost columns get the remainder
      const extra = availableContent - total
      const share = Math.floor(extra / fills.length)
      const remainder = extra - share * fills.length
      fills.forEach((columnIndex, index) => {
        widths[columnIndex] += share + (index < remainder ? 1 : 0)
      })
    }

    return widths
  }

  naturalSize(available: Size): Size {
    const {gridSize} = this.#layout(available)
    let width = gridSize.width
    let height = gridSize.height
    for (const child of this.#extraChildren()) {
      const childSize = child.naturalSize(
        available.shrink(0, Math.min(available.height, height)),
      )
      width = Math.max(width, childSize.width)
      height += childSize.height
    }

    return new Size(width, height)
  }

  render(viewport: Viewport) {
    if (viewport.isEmpty) {
      return super.render(viewport)
    }

    const layout = this.#layout(viewport.contentSize)
    if (layout.rows.length) {
      this.#renderLines(viewport, layout)
      this.#renderCells(viewport, layout)
    }

    let y = layout.gridSize.height
    const width = viewport.contentSize.width
    for (const child of this.#extraChildren()) {
      const remaining = Math.max(0, viewport.contentSize.height - y)
      const height = child.naturalSize(new Size(width, remaining)).height
      viewport.clipped(
        new Rect(new Point(0, y), new Size(width, height)),
        inner => child.render(inner),
      )
      y += height
    }
  }

  /**
   * x-offset of each vertical line (columnCount + 1 entries)
   */
  #columnLines({columnWidths}: GridLayout): number[] {
    const padding = this.#cellPadding * 2
    const xs = [0]
    for (const width of columnWidths) {
      xs.push(xs[xs.length - 1] + width + padding + 1)
    }
    return xs
  }

  /**
   * y-offset of each horizontal line (rows.length + 1 entries)
   */
  #rowLines({rowHeights}: GridLayout): number[] {
    const ys = [0]
    for (const height of rowHeights) {
      ys.push(ys[ys.length - 1] + height + 1)
    }
    return ys
  }

  #renderLines(viewport: Viewport, layout: GridLayout) {
    const {rows, columnCount, rowHeights} = layout
    const xs = this.#columnLines(layout)
    const ys = this.#rowLines(layout)
    const padding = this.#cellPadding * 2

    const rowWeight = (index: number): Weight => {
      const row = rows[index]
      if (!row) {
        return NONE
      }
      return row.type === 'header' ? HEAVY : LIGHT
    }
    // horizontal lines are heavy if either neighbouring row is a header
    const lineWeight = (index: number): Weight =>
      Math.max(rowWeight(index - 1), rowWeight(index)) as Weight

    viewport.usingPen(this.#lineStyle(), () => {
      for (let lineIndex = 0; lineIndex <= rows.length; ++lineIndex) {
        const y = ys[lineIndex]
        const weight = lineWeight(lineIndex)
        const horizontal = HORIZONTAL[weight]
        for (let column = 0; column < columnCount; ++column) {
          const width = layout.columnWidths[column] + padding
          viewport.write(horizontal.repeat(width), new Point(xs[column] + 1, y))
        }

        for (let column = 0; column <= columnCount; ++column) {
          const up = rowWeight(lineIndex - 1)
          const down = rowWeight(lineIndex)
          const left = column > 0 ? weight : NONE
          const right = column < columnCount ? weight : NONE
          viewport.write(
            junction(up, right, down, left),
            new Point(xs[column], y),
          )
        }
      }

      rows.forEach((_row, rowIndex) => {
        const vertical = VERTICAL[rowWeight(rowIndex)]
        const y0 = ys[rowIndex] + 1
        for (let dy = 0; dy < rowHeights[rowIndex]; ++dy) {
          for (const x of xs) {
            viewport.write(vertical, new Point(x, y0 + dy))
          }
        }
      })
    })
  }

  #renderCells(viewport: Viewport, layout: GridLayout) {
    const xs = this.#columnLines(layout)
    const ys = this.#rowLines(layout)
    const cellStyle = this.#cellStyle()
    layout.rows.forEach((row, rowIndex) => {
      const height = layout.rowHeights[rowIndex]
      // fill every cell (including padding and missing cells), like Box does
      for (let column = 0; column < layout.columnCount; ++column) {
        const spaces = ' '.repeat(
          layout.columnWidths[column] + this.#cellPadding * 2,
        )
        for (let dy = 0; dy < height; ++dy) {
          viewport.write(
            spaces,
            new Point(xs[column] + 1, ys[rowIndex] + 1 + dy),
            cellStyle,
          )
        }
      }

      row.children.forEach((cell, column) => {
        if (!cell.isVisible) {
          return
        }
        const columnWidth = layout.columnWidths[column]
        const {x, width} = this.#alignCell(cell, column, columnWidth, height)
        const rect = new Rect(
          new Point(xs[column] + 1 + this.#cellPadding + x, ys[rowIndex] + 1),
          new Size(width, height),
        )
        viewport.clipped(rect, inner => cell.render(inner))
      })
    })
  }

  /**
   * Left-aligned cells are given the whole column; the others are given their
   * natural width, positioned within the column.
   */
  #alignCell(
    cell: View,
    column: number,
    columnWidth: number,
    height: number,
  ): {x: number; width: number} {
    const align = this.#columns[column]?.align ?? 'left'
    if (align === 'left') {
      return {x: 0, width: columnWidth}
    }

    const width = Math.min(
      columnWidth,
      cell.naturalSize(new Size(columnWidth, height)).width,
    )
    const space = columnWidth - width
    return {x: align === 'right' ? space : Math.floor(space / 2), width}
  }

  #lineStyle(): Style {
    return this.purpose.text()
  }

  #cellStyle(): Style {
    return new Style({background: this.purpose.flatBackgroundColor})
  }
}

class Row extends Container {
  #type: GridRowType = 'row'

  constructor({type, ...props}: RowProps = {}) {
    super(props)
    this.#update({type})

    define(this, 'type', {enumerable: true})
  }

  update(props: RowProps) {
    super.update(props)
    this.#update(props)
  }

  #update({type}: RowProps) {
    this.type = type ?? 'row'
  }

  get type(): GridRowType {
    return this.#type
  }
  set type(value: GridRowType) {
    if (value === this.#type) {
      return
    }
    this.#type = value
    // line weights are drawn by the Grid
    this.invalidateRender()
  }

  get isHeader() {
    return this.#type === 'header'
  }
}

Grid.Row = Row

/**
 * Shrinks the widest columns until the total fits in `available`.
 */
function shrinkColumns(widths: number[], available: number): number[] {
  const total = widths.reduce((sum, width) => sum + width, 0)
  if (total <= available) {
    return widths
  }

  // find the largest cap such that sum(min(width, cap)) <= available
  const sorted = [...widths].sort((a, b) => a - b)
  let remaining = available
  let cap = 0
  for (let index = 0; index < sorted.length; ++index) {
    const columnsLeft = sorted.length - index
    if (sorted[index] * columnsLeft > remaining) {
      cap = Math.floor(remaining / columnsLeft)
      break
    }
    remaining -= sorted[index]
  }

  const capped = widths.map(width => Math.min(width, cap))
  // hand out the leftover columns to the capped columns, left to right
  let leftover = available - capped.reduce((sum, width) => sum + width, 0)
  return capped.map((width, index) => {
    if (leftover > 0 && widths[index] > width) {
      leftover -= 1
      return width + 1
    }
    return width
  })
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function junction(up: Weight, right: Weight, down: Weight, left: Weight) {
  return JUNCTIONS[`${up}${right}${down}${left}`] ?? ' '
}

const DEFAULT_CELL_PADDING = 1
const MIN_ROW_HEIGHT = 1

const HORIZONTAL: Record<Weight, string> = {
  [NONE]: ' ',
  [LIGHT]: '─',
  [HEAVY]: '━',
}

const VERTICAL: Record<Weight, string> = {
  [NONE]: ' ',
  [LIGHT]: '│',
  [HEAVY]: '┃',
}

// keys are the weight of the up, right, down, and left arms
const JUNCTIONS: Record<string, string> = {
  // straight lines
  '0101': '─',
  '0202': '━',
  '0102': '╾',
  '0201': '╼',
  '1010': '│',
  '2020': '┃',
  '1020': '╽',
  '2010': '╿',
  // ┌ corners
  '0110': '┌',
  '0210': '┍',
  '0120': '┎',
  '0220': '┏',
  // ┐ corners
  '0011': '┐',
  '0012': '┑',
  '0021': '┒',
  '0022': '┓',
  // └ corners
  '1100': '└',
  '1200': '┕',
  '2100': '┖',
  '2200': '┗',
  // ┘ corners
  '1001': '┘',
  '1002': '┙',
  '2001': '┚',
  '2002': '┛',
  // ├ tees
  '1110': '├',
  '1210': '┝',
  '2110': '┞',
  '1120': '┟',
  '2120': '┠',
  '2210': '┡',
  '1220': '┢',
  '2220': '┣',
  // ┤ tees
  '1011': '┤',
  '1012': '┥',
  '2011': '┦',
  '1021': '┧',
  '2021': '┨',
  '2012': '┩',
  '1022': '┪',
  '2022': '┫',
  // ┬ tees
  '0111': '┬',
  '0112': '┭',
  '0211': '┮',
  '0212': '┯',
  '0121': '┰',
  '0122': '┱',
  '0221': '┲',
  '0222': '┳',
  // ┴ tees
  '1101': '┴',
  '1102': '┵',
  '1201': '┶',
  '1202': '┷',
  '2101': '┸',
  '2102': '┹',
  '2201': '┺',
  '2202': '┻',
  // ┼ crosses
  '1111': '┼',
  '1112': '┽',
  '1211': '┾',
  '1212': '┿',
  '2111': '╀',
  '1121': '╁',
  '2121': '╂',
  '2112': '╃',
  '2211': '╄',
  '1122': '╅',
  '1221': '╆',
  '2212': '╇',
  '1222': '╈',
  '2122': '╉',
  '2221': '╊',
  '2222': '╋',
}
