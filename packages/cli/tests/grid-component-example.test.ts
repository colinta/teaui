import {readFileSync} from 'node:fs'
import {
  Grid,
  lineWidth,
  removeAnsi,
  Screen,
  testRender,
  Text,
} from '@teaui/core'
import {afterEach, describe, expect, it, vi} from 'vitest'

import * as capture from '../lib/examples/samples/capture.js'
import {gridExample} from '../lib/examples/samples/grid.js'

const SIZE = {width: 36, height: 12}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('grid CLI component example', () => {
  it('documents padding, rows, and framework-specific children', () => {
    expect(gridExample.availability).toBe('both')
    expect(
      gridExample.props.map(({name, type, availability}) => ({
        name,
        type,
        availability,
      })),
    ).toEqual(
      expect.arrayContaining([
        {name: 'cellPadding', type: 'number', availability: 'both'},
        {name: 'width', type: 'Dimension', availability: 'both'},
        {name: 'height', type: 'Dimension', availability: 'both'},
        {name: 'children', type: 'View[]', availability: 'core'},
        {name: 'children', type: 'React.ReactNode', availability: 'react'},
        {name: 'Row.type', type: "'row' | 'header'", availability: 'both'},
        {name: 'Row.children', type: 'View[]', availability: 'core'},
        {name: 'Row.children', type: 'React.ReactNode', availability: 'react'},
        {
          name: 'Row.ref',
          type: 'React.Ref<InstanceType<typeof Grid.Row>>',
          availability: 'react',
        },
        {
          name: 'Columns.children',
          type: 'React.ReactNode',
          availability: 'react',
        },
        {
          name: 'Column.width',
          type: "'natural' | 'shrink' | 'fill' | number",
          availability: 'both',
        },
        {
          name: 'Column.align',
          type: "'left' | 'center' | 'right'",
          availability: 'both',
        },
      ]),
    )
    expect(
      gridExample.props.find(prop => prop.name === 'cellPadding')?.description,
    ).toContain('defaults to 1')
    expect(
      gridExample.props.find(prop => prop.name === 'Column.width')?.description,
    ).toContain("Defaults to 'natural'")
    expect(
      gridExample.props.find(prop => prop.name === 'Column.align')?.description,
    ).toContain("defaults to 'left'")
    expect(
      gridExample.props.find(prop => prop.name === 'Row.type')?.description,
    ).toContain("defaults to 'row'")
    for (const framework of ['core', 'react'] as const) {
      const names = gridExample.props
        .filter(
          prop =>
            prop.availability === 'both' || prop.availability === framework,
        )
        .map(prop => prop.name)
      expect(new Set(names).size).toBe(names.length)
      expect(names.includes('Row.ref')).toBe(framework === 'react')
      expect(names.includes('Columns.children')).toBe(framework === 'react')
    }
  })

  it('matches public defaults', () => {
    const grid = new Grid()
    expect(grid.cellPadding).toBe(1)
    expect(grid.columns).toEqual([])
    grid.setColumn(1, {align: 'right'})
    expect(grid.columns).toEqual([{}, {align: 'right'}])
    grid.setColumn(1, {})
    const row = grid.addRow([new Text('a')])
    expect(row.type).toBe('row')
    expect(new Grid.Row().type).toBe('row')
    const header = grid.addRow([new Text('b')], 'header')
    expect(header.type).toBe('header')
    expect(grid.rows).toEqual([row, header])

    const t = testRender(grid, {width: 10, height: 5})
    expect(t.terminal.textContent()).toMatchSnapshot()
  })

  it.each(['core', 'react'] as const)(
    '%s displays and captures the exact deterministic executable sample',
    async framework => {
      const extension = framework === 'core' ? 'js' : 'tsx'
      const moduleUrl = new URL(
        `../lib/examples/samples/grid.${framework}.${extension}`,
        import.meta.url,
      )
      const source = readFileSync(moduleUrl, 'utf8').trimEnd()
      expect(gridExample.source[framework]()).toBe(source)
      expect(source).toContain(`from '@teaui/${framework}'`)
      expect(source).not.toMatch(
        /captureExample|HeadlessProgram|tui-|setTimeout|setInterval|Math\.random|Date\./,
      )
      if (framework === 'core') {
        expect(source).toContain("grid.setColumn(2, {width: 'fill'})")
        expect(source).toContain('grid.addRow(')
        expect(source).toContain("'header'")
        expect(source).toContain('grid.add(')
        expect(source).toContain('await Screen.start(grid)')
      } else {
        expect(source).toContain('<Grid.Columns>')
        expect(source).toContain('<Grid.Column align="right" />')
        expect(source).toContain('<Grid.Column width="fill" />')
        expect(source).toContain('<Grid.Row type="header">')
        expect(source).toContain('<Grid.Row>')
        expect(source).toContain('await run(<App />)')
        expect(source).not.toMatch(/createElement|from '@teaui\/core'/)
      }

      const start = Screen.start
      const captureSpy = vi.spyOn(capture, 'captureExample')
      const output = await gridExample.render[framework]()
      expect(captureSpy).toHaveBeenCalledExactlyOnceWith(moduleUrl, SIZE)
      expect(output).toBe(await captureSpy.mock.results[0].value)
      expect(Screen.start).toBe(start)

      const text = removeAnsi(output)
      const lines = text.split('\n')
      expect(lines).toHaveLength(SIZE.height)
      expect(lines.map(line => lineWidth(line))).toEqual(
        Array(SIZE.height).fill(SIZE.width),
      )
      expect(text).toContain('Fruit')
      expect(text).toContain('Cherries')
      expect(text).toContain('┏')
      expect(text).toContain('╇')
      expect(text).toContain('╈')
      expect(text).toContain('┛')
      expect(text).toContain('Cherries are out of stock.')
      expect(text).toMatchSnapshot()
      // Capture temporarily replaces Screen.start; render sequentially.
      expect(await gridExample.render[framework]()).toBe(output)
      expect(Screen.start).toBe(start)
    },
  )

  it('produces identical Core and public JSX wrapper output', async () => {
    expect(await gridExample.render.react()).toBe(
      await gridExample.render.core(),
    )
  })
})
