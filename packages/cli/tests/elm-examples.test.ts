import {existsSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {describe, expect, it} from 'vitest'
import {removeAnsi} from '@teaui/core'
import {EXAMPLES, listExamples, showExample} from '../lib/examples.js'
import {
  captureElmExample,
  ELM_EXAMPLES,
  ELM_UNSUPPORTED,
  elmExampleSource,
} from '../lib/examples/elm.js'
import {COMPONENTS} from '../lib/examples/catalog.js'
// @ts-expect-error untyped script
import {BUNDLE, compileSamples} from '../scripts/elm-samples.mjs'

/**
 * Where the Elm example cannot show what the React one does, and why.
 */
const OUTPUT_DIFFERS: Record<string, string> = {
  // the React example expands two items with simulated clicks; the Tree
  // owns expansion and Elm cannot send screen input
  tree: 'starts collapsed',
}

const elmExamples = Object.entries(ELM_EXAMPLES).map(([name, example]) => ({
  name,
  example,
}))

function findElm(): string | undefined {
  for (const candidate of [process.env.ELM, 'elm']) {
    if (!candidate) {
      continue
    }
    try {
      execFileSync(candidate, ['--version'], {stdio: 'ignore'})
      return candidate
    } catch {
      // not installed
    }
  }
  return undefined
}

describe('Elm examples', () => {
  it('cover every catalog component, or say why not', () => {
    for (const {name} of COMPONENTS) {
      const supported = name in ELM_EXAMPLES
      const unsupported = name in ELM_UNSUPPORTED
      expect(
        supported !== unsupported,
        `${name} must be in exactly one of ELM_EXAMPLES and ELM_UNSUPPORTED`,
      ).toBe(true)
    }
    const names = new Set(COMPONENTS.map(component => component.name))
    for (const name of [
      ...Object.keys(ELM_EXAMPLES),
      ...Object.keys(ELM_UNSUPPORTED),
    ]) {
      expect(names.has(name), `${name} is not in the catalog`).toBe(true)
    }
  })

  it.each(elmExamples)('$name has a source module', ({example}) => {
    const source = elmExampleSource(example)
    expect(source).toMatch(
      new RegExp(`^module Samples\\.${example.module} exposing \\(main\\)`),
    )
    expect(readFileSync(BUNDLE, 'utf8')).toContain(
      `'${example.module}':{'init'`,
    )
  })

  it.each(elmExamples.filter(({name}) => !(name in OUTPUT_DIFFERS)))(
    '$name shows what the React example shows',
    async ({name, example}) => {
      const react = EXAMPLES.find(each => each.name === name)!
      const [elmOutput, reactOutput] = [
        await captureElmExample(example),
        await react.render.react!(),
      ].map(removeAnsi)
      expect(elmOutput).toBe(reactOutput)
    },
  )

  it.each(elmExamples.filter(({name}) => name in OUTPUT_DIFFERS))(
    '$name renders',
    async ({example}) => {
      expect(removeAnsi(await captureElmExample(example))).toMatchSnapshot()
    },
  )

  it('lists Elm examples and unsupported components', () => {
    const list = listExamples('elm')
    expect(list).toContain('Component examples (Elm):')
    expect(list).toMatch(/^ {2}button +ready$/m)
    expect(list).toMatch(/^ {2}br +unsupported \(React only/m)
    expect(list).toContain('Run teaui example <name> --elm.')
  })

  it('shows an Elm example: the Core props, the Elm source, and its output', async () => {
    const shown = removeAnsi(await showExample('button', 'elm'))
    expect(shown).toContain('module Samples.Button exposing (main)')
    expect(shown).toContain('Events.onClick Clicked')
    expect(shown).toContain('[ Clicks: 0 ]')
    // Core props, not React's
    expect(shown).toContain('children?')
    expect(shown).not.toContain('ref?')
  })

  it('does not show unsupported components for Elm', async () => {
    await expect(showExample('subprocess', 'elm')).rejects.toThrow(
      /Unknown component/,
    )
  })

  const elm = findElm()
  it.skipIf(!elm)(
    'the committed bundle is up to date (run bun run elm-samples)',
    () => {
      expect(existsSync(BUNDLE)).toBe(true)
      expect(readFileSync(BUNDLE, 'utf8')).toBe(compileSamples(elm))
    },
    120_000,
  )
})
