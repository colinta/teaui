import {createServer, type Server} from 'node:http'
import {afterAll, beforeAll, describe, it} from 'vitest'
// @ts-expect-error untyped package
import XMLHttpRequest from 'xhr2'
import type {ElmModules} from '../lib/loadElm.js'
import {compileExample} from './compile.js'
import {ELM} from './elm.js'
import {startElm} from './screen.js'

describe.skipIf(!ELM)('elm/http under Node', () => {
  let Elm: ElmModules
  let server: Server
  let url: string

  beforeAll(async () => {
    Elm = await compileExample('e2e/http')
    server = createServer((_request, response) => response.end('hello'))
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    const address = server.address() as {port: number}
    url = `http://127.0.0.1:${address.port}/`
    // the README's recipe
    ;(globalThis as {XMLHttpRequest?: unknown}).XMLHttpRequest = XMLHttpRequest
  }, 120_000)

  afterAll(() => {
    server?.close()
    delete (globalThis as {XMLHttpRequest?: unknown}).XMLHttpRequest
  })

  it('runs Http.get with an XMLHttpRequest from xhr2', async () => {
    const app = await startElm(Elm.Main, {flags: {url}, cols: 20, rows: 1})
    try {
      await app.waitFor('got: hello')
    } finally {
      app.stop()
    }
  })
})
