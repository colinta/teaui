import {readFileSync} from 'node:fs'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {lineWidth, removeAnsi} from '@teaui/core'

import {pickerExample} from '../lib/examples/samples/picker.js'
import * as capture from '../lib/examples/samples/capture.js'

const SIZE = {width: 30, height: 12}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('picker CLI component example', () => {
  it('documents the props for each public API', () => {
    expect(pickerExample.availability).toBe('both')

    for (const framework of ['core', 'react'] as const) {
      const names = pickerExample.props
        .filter(
          prop =>
            prop.availability === 'both' || prop.availability === framework,
        )
        .map(prop => prop.name)
      expect(names).toEqual(
        expect.arrayContaining([
          'choices',
          'multiple',
          'selected',
          'onSubmit',
          'filterable',
          'filter',
          'wrapAround',
          'isEnabled',
          'formName',
          'purpose',
          'width',
          'height',
        ]),
      )
    }
  })

  it.each(['core', 'react'] as const)(
    '%s displays and captures the exact executable sample',
    async framework => {
      const moduleUrl = new URL(
        `../lib/examples/samples/picker.${framework}.${framework === 'react' ? 'tsx' : 'js'}`,
        import.meta.url,
      )
      const source = readFileSync(moduleUrl, 'utf8').trimEnd()
      expect(pickerExample.source[framework]()).toBe(source)
      expect(source).not.toMatch(/captureExample|HeadlessProgram|tui-/)
      expect(source).toContain(`from '@teaui/${framework}'`)
      if (framework === 'react') {
        expect(source).toContain('await run(<App />)')
        expect(source).toContain('<Picker<string>')
        expect(source).not.toContain('createElement')
      } else {
        expect(source).toContain('await Screen.start(examples)')
      }

      const captureSpy = vi.spyOn(capture, 'captureExample')
      const output = await pickerExample.render[framework]()
      expect(captureSpy).toHaveBeenCalledExactlyOnceWith(moduleUrl, SIZE)

      const rendered = removeAnsi(output)
      expect(rendered).toContain('› Apple')
      expect(rendered).toContain('/ Type to filter')
      expect(rendered).toContain('☑ Banana')
      expect(rendered).toContain('Picked: nothing yet')
      const lines = rendered.split('\n')
      expect(lines).toHaveLength(SIZE.height)
      expect(lines.map(line => lineWidth(line))).toEqual(
        Array(SIZE.height).fill(SIZE.width),
      )
      expect(rendered).toMatchSnapshot()
    },
  )

  it('produces identical Core and React text', async () => {
    expect(removeAnsi(await pickerExample.render.react())).toBe(
      removeAnsi(await pickerExample.render.core()),
    )
  })
})
