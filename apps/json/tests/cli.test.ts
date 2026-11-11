import {describe, it, expect} from 'vitest'
import {parseCliArgs, parseJson} from '../lib/cli.js'

describe('parseCliArgs', () => {
  it('defaults to inline, stdin, fully expanded', () => {
    expect(parseCliArgs([])).toEqual({
      file: undefined,
      depth: undefined,
      fullscreen: false,
      help: false,
    })
  })

  it('accepts a file, depth and fullscreen', () => {
    expect(parseCliArgs(['data.json', '-d', '2', '--fullscreen'])).toEqual({
      file: 'data.json',
      depth: 2,
      fullscreen: true,
      help: false,
    })
  })

  it('treats - as stdin', () => {
    expect(parseCliArgs(['-']).file).toBeUndefined()
  })

  it('lets --inline override --fullscreen', () => {
    expect(parseCliArgs(['--fullscreen', '--inline']).fullscreen).toBe(false)
  })

  it('rejects bad input', () => {
    expect(() => parseCliArgs(['--depth', 'x'])).toThrow('Invalid --depth')
    expect(() => parseCliArgs(['a.json', 'b.json'])).toThrow('at most one')
    expect(() => parseCliArgs(['--nope'])).toThrow()
  })
})

describe('parseJson', () => {
  it('parses JSON and reports errors', () => {
    expect(parseJson('{"a": 1}')).toEqual({a: 1})
    expect(() => parseJson('{')).toThrow('Invalid JSON')
  })
})
