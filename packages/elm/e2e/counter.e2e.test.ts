import {afterEach, beforeAll, describe, expect, it} from 'vitest'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadElm, type ElmModules} from '../lib/loadElm.js'
import {compileElm, ELM, PACKAGE_DIR} from './elm.js'
import {startElm} from './screen.js'

describe.skipIf(!ELM)('examples/counter', () => {
  let Elm: ElmModules
  let stop: (() => void) | undefined

  beforeAll(async () => {
    const output = join(mkdtempSync(join(tmpdir(), 'teaui-elm-')), 'main.js')
    compileElm(join(PACKAGE_DIR, 'examples/counter'), ['src/Main.elm'], output)
    Elm = await loadElm(output)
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
