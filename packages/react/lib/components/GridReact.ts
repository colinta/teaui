import {
  Container,
  Grid,
  Size,
  View,
  type GridColumn,
  type Viewport,
} from '@teaui/core'

/**
 * Host element for `<Grid.Column>`. Takes no space and draws nothing, it only
 * carries a column's options. Its `GridColumnsElement` parent copies them to
 * the `Grid` with `grid.setColumn(index, options)`.
 */
export class GridColumnElement extends View {
  #options: GridColumn

  constructor(props: GridColumn = {}) {
    // `width` means something else to a View: it is a GridDimension here
    super({})
    this.#options = columnOptions(props)
  }

  get options(): GridColumn {
    return this.#options
  }

  get isLayoutMarker() {
    return true
  }

  update(props: GridColumn) {
    this.#options = columnOptions(props)
    if (this.parent instanceof GridColumnsElement) {
      this.parent.sync()
    }
  }

  naturalSize(): Size {
    return Size.zero
  }

  render(_viewport: Viewport) {}
}

/**
 * Host element for `<Grid.Columns>`. The index of each `<Grid.Column>` child is
 * the index of the column that it configures in the parent `Grid`.
 */
export class GridColumnsElement extends Container {
  #grid: Grid | undefined
  #applied: {grid: Grid; count: number} | undefined

  constructor() {
    super({})
  }

  get isLayoutMarker() {
    return true
  }

  naturalSize(): Size {
    return Size.zero
  }

  render(_viewport: Viewport) {}

  add(child: View, at?: number) {
    super.add(child, at)
    this.sync()
  }

  removeChild(child: View) {
    super.removeChild(child)
    this.sync()
  }

  willMoveTo(parent: View) {
    this.#grid = parent instanceof Grid ? parent : undefined
    this.sync()
  }

  didMoveFrom(_parent: View) {
    if (!(this.parent instanceof Grid)) {
      this.#grid = undefined
      this.sync()
    }
  }

  /**
   * Copies the options of the `<Grid.Column>` children to the Grid, and resets
   * columns that are no longer declared.
   */
  sync() {
    const grid = this.#grid
    const previous = this.#applied
    if (previous && previous.grid !== grid) {
      resetColumns(previous.grid, 0, previous.count)
      this.#applied = undefined
    }
    if (!grid) {
      return
    }

    const columns = this.children.filter(
      child => child instanceof GridColumnElement,
    )
    columns.forEach((column, index) => grid.setColumn(index, column.options))
    resetColumns(grid, columns.length, this.#applied?.count ?? 0)
    this.#applied = {grid, count: columns.length}
  }
}

function resetColumns(grid: Grid, from: number, to: number) {
  for (let index = from; index < to; ++index) {
    grid.setColumn(index, {})
  }
}

function columnOptions({width, align}: GridColumn): GridColumn {
  return {width, align}
}
