import {afterEach, beforeAll, describe, expect, it, vi} from 'vitest'
import type {ElmModules, ElmPorts} from '../lib/loadElm.js'
import {compileExample} from './compile.js'
import {ELM} from './elm.js'
import {startElm} from './screen.js'

describe.skipIf(!ELM)('examples/clock', () => {
  let Elm: ElmModules
  let stop: (() => void) | undefined

  beforeAll(async () => {
    Elm = await compileExample('examples/clock')
  }, 120_000)

  afterEach(() => {
    stop?.()
    stop = undefined
  })

  it('ticks with Time.every', async () => {
    const app = await startElm(Elm.Main, {cols: 40, rows: 16})
    stop = app.stop
    await app.waitFor('Pause')
    const first = app.text()
    await app.settle(350)
    expect(app.text()).not.toBe(first)
  })

  it('stops ticking when paused', async () => {
    const app = await startElm(Elm.Main, {cols: 40, rows: 16})
    stop = app.stop
    await app.waitFor('Pause')
    app.key('space')
    await app.waitFor('Start')
    const paused = app.text()
    await app.settle(300)
    expect(app.text()).toBe(paused)
  })

  it("sends laps out of the app's own port, and resets from it", async () => {
    const laps: string[] = []
    let ports: ElmPorts = {}
    const app = await startElm(Elm.Main, {
      cols: 40,
      rows: 16,
      ports(appPorts) {
        ports = appPorts
        appPorts.lap.subscribe!(time => laps.push(String(time)))
      },
    })
    stop = app.stop
    await app.waitFor('Pause')
    app.key('l')
    await app.waitFor('Lap 1:')
    expect(laps).toHaveLength(1)
    expect(laps[0]).toMatch(/^\d+\.\ds$/)

    ports.reset.send!(null)
    await app.settle()
    expect(app.text()).not.toContain('Lap 1:')
  })

  it('hears about its size through TeaUI.onResize', async () => {
    const app = await startElm(Elm.Main, {
      cols: 40,
      rows: 16,
      // init sees a different size than the screen has
      size: {width: 80, height: 24},
    })
    stop = app.stop
    await app.waitFor('Size: 40×16')
  })

  describe("in an inline display with height: 'natural'", () => {
    it('is as tall as its view, and grows with it', async () => {
      const app = await startElm(Elm.Main, {
        cols: 40,
        rows: 30,
        inline: true,
      })
      stop = app.stop
      // padding, digits (5 rows), buttons (3 rows), the size, and gaps
      await app.waitFor('Pause')
      const rows = app.regionRows()!
      expect(rows).toBeLessThan(30)

      app.key('l')
      await app.waitFor('Lap 1:')
      await vi.waitFor(() => expect(app.regionRows()).toBe(rows + 1))
    })

    it('reports the size of the region, not the terminal', async () => {
      const app = await startElm(Elm.Main, {
        cols: 40,
        rows: 30,
        inline: true,
      })
      stop = app.stop
      await app.waitFor('Pause')
      await vi.waitFor(() =>
        expect(app.text()).toContain(`Size: 40×${app.regionRows()}`),
      )
    })
  })
})
