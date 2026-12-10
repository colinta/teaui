import {
  BarChart,
  Canvas,
  createView,
  Grid,
  type GridColumn,
  Input,
  LineChart,
  ScrollableList,
  Size,
  Style,
  Table,
  Text,
  Tree,
  updateView,
  View,
} from '@teaui/core'
import {type Span, spansToText} from './values.js'

/**
 * How the host turns an element into a view. Most elements use the shared
 * element table from `@teaui/core`. The `elm-*` elements adapt components
 * whose React and Core APIs take functions (`format`, `renderItem`, `draw`)
 * into props that Elm can send as data.
 */
export interface Adapter {
  create(props: Props, children: readonly View[]): View
  update(view: View, props: Props, children: readonly View[]): void
  /**
   * When defined, the host does not add the child views to the view; the
   * adapter places them (or hands them to the view through props).
   */
  setChildren?(view: View, children: readonly View[]): void
}

export type Props = Record<string, any>

export function adapterFor(type: string): Adapter {
  return ADAPTERS[type] ?? coreAdapter(type)
}

function coreAdapter(type: string): Adapter {
  return {
    create(props) {
      const view = createView(type, props)
      if (!view) {
        throw new Error(`Unknown TeaUI element "${type}"`)
      }
      return view
    },
    update(view, props) {
      updateView(view, type, props)
    },
  }
}

/**
 * `TeaUI.text`: a core `Text`, from a string or from styled spans.
 */
const textAdapter: Adapter = {
  create(props) {
    return new Text(textProps(props))
  },
  update(view, props) {
    view.update(textProps(props))
  },
}

function textProps({spans, text, ...props}: Props): Props {
  return {
    ...props,
    text: spans ? spansToText(spans as Span[]) : (text ?? ''),
  }
}

/**
 * `TeaUI.table`: each row is a record of already-formatted cells, keyed by
 * column key.
 */
const tableAdapter: Adapter = {
  create(props) {
    return new Table(tableProps(props) as any)
  },
  update(view, props) {
    ;(view as Table<any>).update(tableProps(props) as any)
  },
}

function tableProps({rows, ...props}: Props): Props {
  const data = ((rows ?? []) as Record<string, string>[]).map(cells => ({
    ...cells,
  }))
  return {
    ...props,
    data,
    columns: props.columns ?? [],
    format: (key: string, row: Record<string, string>) => row[key] ?? '',
  }
}

/**
 * `TeaUI.scrollableList`: the items are the children, and the list's data is
 * their indexes. The core list renders Container children by index when it
 * has no `renderItem`, the same way the React list works.
 */
const listAdapter: Adapter = {
  create(props, children) {
    return new ScrollableList(listProps(props, children) as any)
  },
  update(view, props, children) {
    const list = view as ScrollableList<number>
    const {data, ...listViewProps} = listProps(props, children)
    list.update({...listViewProps, data} as any)
    // update() does not read data; the rows (and their sizes) follow the
    // children
    list.updateData(data)
  },
}

function listProps(props: Props, children: readonly View[]): Props {
  return {...props, data: children.map((_, index) => index)}
}

/**
 * `TeaUI.tree`: the first child is the title, the rest are `elm-tree-item`s.
 * Each item's first child is its label, the rest are its sub-items. The core
 * Tree owns which items are expanded.
 */
class TreeItem extends View {
  label: View | undefined
  items: TreeItem[] = []

  // never mounted: it only carries the label and sub-items to the Tree
  naturalSize() {
    return Size.zero
  }

  render() {}
}

const treeItemAdapter: Adapter = {
  create(_props, children) {
    const item = new TreeItem()
    assignTreeItem(item, children)
    return item
  },
  update() {},
  setChildren(view, children) {
    assignTreeItem(view as TreeItem, children)
  },
}

function assignTreeItem(item: TreeItem, children: readonly View[]) {
  const [label, ...items] = children
  item.label = label
  item.items = items.filter(child => child instanceof TreeItem)
}

const treeAdapter: Adapter = {
  create(props, children) {
    return new Tree(treeProps(props, children) as any)
  },
  update(view, props, children) {
    ;(view as Tree<TreeItem>).update(treeProps(props, children) as any)
  },
  // the title and items are handed over in treeProps, and the Tree places
  // them; the host must not add them itself
  setChildren() {},
}

function treeProps(props: Props, children: readonly View[]): Props {
  const [titleView, ...items] = children
  return {
    ...props,
    titleView: titleView ?? new Text(),
    data: items.filter(item => item instanceof TreeItem),
    render: (item: TreeItem) => item.label ?? new Text(),
    getChildren: (item: TreeItem) => item.items,
  }
}

/**
 * `TeaUI.canvas`: a list of drawing operations, replayed on every draw.
 */
type CanvasOp =
  | ['set' | 'unset' | 'toggle', number, number]
  | ['line', number, number, number, number]
  | ['rect' | 'fillRect', number, number, number, number]
  | ['circle' | 'fillCircle', number, number, number]
  | ['clear']

const canvasAdapter: Adapter = {
  create(props) {
    return new Canvas(canvasProps(props))
  },
  update(view, props) {
    view.update(canvasProps(props))
  },
}

function canvasProps({ops, ...props}: Props): Props {
  const operations = (ops ?? []) as CanvasOp[]
  return {
    ...props,
    draw: (canvas: Canvas) => {
      for (const op of operations) {
        drawOp(canvas, op)
      }
    },
  }
}

function drawOp(canvas: Canvas, op: CanvasOp) {
  switch (op[0]) {
    case 'set':
      return canvas.set(op[1], op[2])
    case 'unset':
      return canvas.unset(op[1], op[2])
    case 'toggle':
      return canvas.toggle(op[1], op[2])
    case 'line':
      return canvas.line(op[1], op[2], op[3], op[4])
    case 'rect':
      return canvas.rect(op[1], op[2], op[3], op[4])
    case 'fillRect':
      return canvas.fillRect(op[1], op[2], op[3], op[4])
    case 'circle':
      return canvas.circle(op[1], op[2], op[3])
    case 'fillCircle':
      return canvas.fillCircle(op[1], op[2], op[3])
    case 'clear':
      return canvas.clear()
  }
}

/**
 * `TeaUI.barChart` and `TeaUI.lineChart`: data is a list of `[x, y]` points,
 * and `xLabels` an optional label per point.
 */
type ChartPoint = [number, number]

function chartProps({data, xLabels, ...props}: Props): Props {
  const labels = xLabels as (string | null)[] | undefined
  return {
    ...props,
    data: (data ?? []) as ChartPoint[],
    extract: (row: ChartPoint) => row,
    xLabels: labels
      ? (_row: ChartPoint, index: number) => labels[index] ?? null
      : undefined,
  }
}

const barChartAdapter: Adapter = {
  create(props) {
    const {data, ...options} = chartProps(props)
    return new BarChart(data, options as any)
  },
  update(view, props) {
    ;(view as BarChart<ChartPoint>).update(chartProps(props))
  },
}

const lineChartAdapter: Adapter = {
  create(props) {
    const {data, ...options} = chartProps(props)
    return new LineChart(data, options as any)
  },
  update(view, props) {
    ;(view as LineChart<ChartPoint>).update(chartProps(props))
  },
}

/**
 * `TeaUI.grid`: `columns` configures the columns by position, like React's
 * `<Grid.Columns>`.
 */
const gridAdapter: Adapter = {
  create({columns, ...props}) {
    const grid = new Grid(props)
    setGridColumns(grid, columns)
    return grid
  },
  update(view, {columns, ...props}) {
    view.update(props)
    setGridColumns(view as Grid, columns)
  },
}

function setGridColumns(grid: Grid, columns: GridColumn[] | undefined) {
  const next = columns ?? []
  const count = Math.max(next.length, grid.columns.length)
  for (let index = 0; index < count; index++) {
    grid.setColumn(index, next[index] ?? {})
  }
}

/**
 * `TeaUI.input` with `TeaUI.Attr.formatStyle`: draws the text in that style,
 * as a `format` function that adds SGR codes would.
 */
const inputAdapter: Adapter = {
  create(props) {
    return new Input(inputProps(props) as any)
  },
  update(view, props) {
    view.update(inputProps(props))
  },
}

function inputProps({formatStyle, ...props}: Props): Props {
  if (!(formatStyle instanceof Style)) {
    return props
  }
  return {
    ...props,
    format: (text: string) => formatStyle.toSGR(Style.NONE, text),
  }
}

/**
 * `TeaUI.plot` with `TeaUI.Attr.yLabelFormat`: the y-axis labels, as the
 * `yLabels` function would format them.
 */
interface LabelFormat {
  decimals?: number
  hideBelow?: number | null
  prefix?: string
  suffix?: string
}

const plotAdapter: Adapter = {
  create(props) {
    const view = createView('tui-plot', plotProps(props))!
    return view
  },
  update(view, props) {
    view.update(plotProps(props))
  },
}

function plotProps({yLabelFormat, ...props}: Props): Props {
  const format = yLabelFormat as LabelFormat | undefined
  if (!format) {
    return props
  }
  return {
    ...props,
    yLabels: (value: number) =>
      format.hideBelow != null && value < format.hideBelow
        ? null
        : `${format.prefix ?? ''}${value.toFixed(format.decimals ?? 0)}${format.suffix ?? ''}`,
  }
}

const ADAPTERS: Record<string, Adapter> = {
  'elm-text': textAdapter,
  'elm-table': tableAdapter,
  'elm-list': listAdapter,
  'elm-tree': treeAdapter,
  'elm-tree-item': treeItemAdapter,
  'elm-canvas': canvasAdapter,
  'elm-bar-chart': barChartAdapter,
  'elm-line-chart': lineChartAdapter,
  'tui-grid': gridAdapter,
  'tui-input': inputAdapter,
  'tui-plot': plotAdapter,
}
