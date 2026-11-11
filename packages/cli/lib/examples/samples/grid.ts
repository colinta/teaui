import {readFileSync} from 'node:fs'

import {captureExample} from './capture.js'
import type {ComponentExample} from './types.js'

const WIDTH = 36
const HEIGHT = 12

export const gridExample: ComponentExample = {
  name: 'grid',
  availability: 'both',
  description:
    'Spreadsheet-like rows of cells separated by lines; header rows use thick lines',
  props: [
    {
      name: 'cellPadding',
      type: 'number',
      description: 'Spaces on the left and right of every cell; defaults to 1',
      availability: 'both',
    },
    {
      name: 'width',
      type: 'Dimension',
      description: 'Inherited width; numeric values are terminal columns',
      availability: 'both',
    },
    {
      name: 'height',
      type: 'Dimension',
      description: 'Inherited height; numeric values are terminal rows',
      availability: 'both',
    },
    {
      name: 'children',
      type: 'View[]',
      description:
        'Grid.Row views; prefer addRow(cells, type). Other views render below the grid',
      availability: 'core',
    },
    {
      name: 'children',
      type: 'React.ReactNode',
      description: 'Grid.Row elements; other children render below the grid',
      availability: 'react',
    },
    {
      name: 'Row.type',
      type: "'row' | 'header'",
      description:
        "Header rows are surrounded by thick lines; defaults to 'row'",
      availability: 'both',
    },
    {
      name: 'Row.children',
      type: 'View[]',
      description: 'One view per cell; short rows leave trailing cells empty',
      availability: 'core',
    },
    {
      name: 'Row.children',
      type: 'React.ReactNode',
      description:
        'One element per cell; adjacent bare strings merge into one cell',
      availability: 'react',
    },
    {
      name: 'Row.ref',
      type: 'React.Ref<InstanceType<typeof Grid.Row>>',
      description: 'Reference to the underlying Core row',
      availability: 'react',
    },
    {
      name: 'Columns.children',
      type: 'React.ReactNode',
      description:
        'Grid.Column elements; the Nth Grid.Column configures the Nth column. Core: grid.setColumn(index, options)',
      availability: 'react',
    },
    {
      name: 'Column.width',
      type: "'natural' | 'shrink' | 'fill' | number",
      description:
        "natural: widest cell; number: fixed (truncates cells); shrink: gives up width when the grid is too wide; fill: takes extra width. Defaults to 'natural'",
      availability: 'both',
    },
    {
      name: 'Column.align',
      type: "'left' | 'center' | 'right'",
      description: "Aligns cells within the column; defaults to 'left'",
      availability: 'both',
    },
  ],
  source: {
    core: () => readExampleSource('grid.core.js'),
    react: () => readExampleSource('grid.react.tsx'),
  },
  render: {
    core: () => renderSample('grid.core.js'),
    react: () => renderSample('grid.react.tsx'),
  },
}

function readExampleSource(filename: string): string {
  return readFileSync(
    new URL(`./${filename}`, import.meta.url),
    'utf8',
  ).trimEnd()
}

function renderSample(filename: string): Promise<string> {
  return captureExample(new URL(`./${filename}`, import.meta.url), {
    width: WIDTH,
    height: HEIGHT,
  })
}
