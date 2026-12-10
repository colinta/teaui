import {afterEach, beforeAll, describe, expect, it} from 'vitest'
import type {ElmModules} from '../lib/loadElm.js'
import {compileExample} from './compile.js'
import {ELM} from './elm.js'
import {startElm} from './screen.js'

describe.skipIf(!ELM)('examples/counter', () => {
  let Elm: ElmModules
  let stop: (() => void) | undefined

  beforeAll(async () => {
    Elm = await compileExample('examples/counter')
  }, 120_000)

  afterEach(() => {
    stop?.()
    stop = undefined
  })

  it('renders the first view', async () => {
    const app = await startElm(Elm.Main, {cols: 32, rows: 8})
    stop = app.stop
    expect(await app.waitFor('Count: 0')).toMatchSnapshot()
  })

  it('counts with the hot keys', async () => {
    const app = await startElm(Elm.Main, {cols: 32, rows: 8})
    stop = app.stop
    await app.waitFor('Count: 0')
    app.key('+')
    await app.waitFor('Count: 1')
    app.key('+')
    app.key('+')
    await app.waitFor('Count: 3')
    app.key('-')
    await app.waitFor('Count: 2')
  })

  it('counts with the mouse', async () => {
    const app = await startElm(Elm.Main, {cols: 32, rows: 8})
    stop = app.stop
    const screen = await app.waitFor('Count: 0')
    const row = screen.split('\n').findIndex(line => line.includes('+1'))
    const column = screen.split('\n')[row].indexOf('+1')
    app.click(column, row)
    await app.waitFor('Count: 1')
  })

  it('exits with q', async () => {
    const app = await startElm(Elm.Main, {cols: 32, rows: 8})
    stop = app.stop
    await app.waitFor('Count: 0')
    app.key('q')
    await app.settle()
    expect(app.exits).toEqual([1])
  })
})
