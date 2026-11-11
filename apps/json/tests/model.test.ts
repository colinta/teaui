import {describe, it, expect} from 'vitest'
import {
  buildTree,
  flatten,
  jqCommand,
  jqFilter,
  nodesDeeperThan,
  shellQuote,
} from '../lib/model.js'

const DOC = {
  id: 'workpad_1',
  sections: {
    plan: [],
    note: [{id: 'entry_1'}, {id: 'entry_2'}],
  },
}

describe('jqFilter', () => {
  it('formats the root', () => {
    expect(jqFilter([])).toBe('.')
  })

  it('formats keys and generalizes array indices', () => {
    expect(jqFilter(['sections', 'note', 0, 'id'])).toBe('.sections.note[].id')
  })

  it('formats root arrays', () => {
    expect(jqFilter([0])).toBe('.[]')
    expect(jqFilter([3, 'name'])).toBe('.[].name')
    expect(jqFilter([0, 1])).toBe('.[][]')
  })

  it('quotes keys that are not identifiers', () => {
    expect(jqFilter(['foo-bar', 'a b', '1x', '_ok'])).toBe(
      '."foo-bar"."a b"."1x"._ok',
    )
    expect(jqFilter(['say "hi"'])).toBe('."say \\"hi\\""')
  })
})

describe('jqCommand', () => {
  it('wraps the filter in single quotes', () => {
    expect(jqCommand(['sections', 'note', 0, 'id'])).toBe(
      "jq -r '.sections.note[].id'",
    )
  })

  it('escapes single quotes for the shell', () => {
    expect(shellQuote("it's")).toBe(`'it'\\''s'`)
    expect(jqCommand(["it's"])).toBe(`jq -r '."it'\\''s"'`)
  })
})

describe('buildTree/flatten', () => {
  it('flattens every line when nothing is collapsed', () => {
    const root = buildTree(DOC)
    const lines = flatten(root, new Set()).map(
      ({type, node}) => `${type} ${jqFilter(node.path)}`,
    )
    expect(lines).toEqual([
      'open .',
      'value .id',
      'open .sections',
      'value .sections.plan',
      'open .sections.note',
      'open .sections.note[]',
      'value .sections.note[].id',
      'close .sections.note[]',
      'open .sections.note[]',
      'value .sections.note[].id',
      'close .sections.note[]',
      'close .sections.note',
      'close .sections',
      'close .',
    ])
  })

  it('skips the children of collapsed nodes', () => {
    const root = buildTree(DOC)
    const sections = root.children[1]
    const lines = flatten(root, new Set([sections])).map(({type}) => type)
    expect(lines).toEqual(['open', 'value', 'collapsed', 'close'])
  })

  it('tracks keys, depth and isLast', () => {
    const root = buildTree(DOC)
    const [id, sections] = root.children
    expect(id).toMatchObject({key: 'id', depth: 1, isLast: false})
    expect(sections).toMatchObject({key: 'sections', depth: 1, isLast: true})
    expect(sections.children[1].children[1]).toMatchObject({
      key: 1,
      path: ['sections', 'note', 1],
      isLast: true,
    })
  })

  it('treats primitives as a single value line', () => {
    const lines = flatten(buildTree('hello'), new Set())
    expect(lines).toHaveLength(1)
    expect(lines[0].type).toBe('value')
  })
})

describe('nodesDeeperThan', () => {
  it('returns collapsible nodes at or below the depth', () => {
    const root = buildTree(DOC)
    expect(nodesDeeperThan(root, 2).map(node => jqFilter(node.path))).toEqual([
      '.sections.note',
      '.sections.note[]',
      '.sections.note[]',
    ])
  })
})
