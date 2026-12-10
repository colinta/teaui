import {afterEach, beforeAll, describe, expect, it} from 'vitest'
import type {ElmModules} from '../lib/loadElm.js'
import {compileExample} from './compile.js'
import {ELM} from './elm.js'
import {startElm} from './screen.js'

describe.skipIf(!ELM)('examples/todos', () => {
  let Elm: ElmModules
  let stop: (() => void) | undefined

  beforeAll(async () => {
    Elm = await compileExample('examples/todos')
  }, 120_000)

  afterEach(() => {
    stop?.()
    stop = undefined
  })

  async function start() {
    const app = await startElm(Elm.Main, {cols: 40, rows: 14})
    stop = app.stop
    await app.waitFor('1 left')
    return app
  }

  it('focuses the input from init, so typing goes into it', async () => {
    const app = await start()
    app.type('Buy milk')
    await app.waitFor('Buy milk')
    app.key('return')
    await app.waitFor('2 left')
    expect(await app.waitFor('list is 2 rows')).toMatchSnapshot()
  })

  it('keeps every typed character while Elm catches up', async () => {
    const app = await start()
    const text = 'the quick brown fox'
    // interleave the keys with Elm's renders, so that some renders were
    // computed before Elm saw the latest keys
    for (const [index, char] of [...text].entries()) {
      app.key(char === ' ' ? 'space' : char)
      for (let wait = 0; wait < index % 4; wait++) {
        await Promise.resolve()
      }
    }
    await app.settle()
    expect(app.text()).toContain(text)
    app.key('return')
    await app.waitFor('2 left')
    expect(app.text()).toContain(text)
  })

  it('checks off a todo, and clears done todos', async () => {
    const app = await start()
    const screen = app.text()
    const row = screen.split('\n').findIndex(line => line.includes('Try'))
    app.click(screen.split('\n')[row].indexOf('Try'), row)
    await app.waitFor('0 left')
    app.key('d', {ctrl: true})
    await app.settle()
    expect(app.text()).not.toContain('Try @teaui/elm')
  })
})
