import {describe, expect, it} from 'vitest'
// @ts-expect-error untyped script
import {readFixtures} from '../scripts/fixtures.mjs'
import type {TreeNode} from '../lib/protocol.js'
import {mountHost} from './harness.js'

/**
 * The fixtures are trees encoded by the Elm half (`bun run fixtures`); render
 * them with the JS half, so that both agree on the JSON.
 */
const fixtures = Object.entries(readFixtures() as Record<string, string>).map(
  ([file, json]) => {
    const {width, height, tree} = JSON.parse(json) as {
      width: number
      height: number
      tree: TreeNode
    }
    return {name: file.replace(/\.json$/, ''), width, height, tree}
  },
)

describe('contract fixtures', () => {
  it('has fixtures', () => {
    expect(fixtures.length).toBeGreaterThan(10)
  })

  it.each(fixtures)('renders $name', ({width, height, tree}) => {
    const h = mountHost({width, height})
    h.render(tree)
    expect(h.errors).toEqual([])
    expect(h.text()).toMatchSnapshot()
  })
})
