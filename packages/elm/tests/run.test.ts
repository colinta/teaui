import {afterEach, describe, expect, it, vi} from 'vitest'
import {Screen, TestProgram, type View} from '@teaui/core'
import {evaluateElm, loadElm} from '../lib/loadElm.js'
import {run} from '../lib/run.js'
import type {InMessage, OutMessage, TreeNode} from '../lib/protocol.js'
import {settle} from './harness.js'

/**
 * A stand-in for a compiled TeaUI.program: it records what it receives, and
 * the test decides what it sends.
 */
function fakeElm({
  tree = {t: 'elm-text', p: {text: 'hello'}} as TreeNode,
  resizePort = true,
} = {}) {
  const subscribers = new Set<(value: unknown) => void>()
  const received: InMessage[] = []
  const resizes: unknown[] = []
  const calls: string[] = []
  let flags: unknown
  const ports: Record<string, object> = {
    teauiOut: {
      subscribe: (callback: (value: unknown) => void) => {
        calls.push('subscribe')
        subscribers.add(callback)
      },
      unsubscribe: (callback: (value: unknown) => void) =>
        subscribers.delete(callback),
    },
    teauiIn: {send: (message: InMessage) => received.push(message)},
    appPort: {subscribe() {}},
  }
  if (resizePort) {
    ports.teauiResize = {send: (size: unknown) => resizes.push(size)}
  }
  const emit = (message: OutMessage) => {
    for (const subscriber of subscribers) {
      subscriber(message)
    }
  }
  return {
    main: {
      init(options?: {flags?: unknown}) {
        calls.push('init')
        flags = options?.flags
        // like Elm, commands from init arrive after init returns
        setTimeout(() => emit({type: 'render', gen: 1, ack: 0, tree}), 0)
        return {ports}
      },
    },
    emit,
    received,
    resizes,
    calls,
    get flags() {
      return flags
    },
  }
}

const originalStart = Screen.start
let started: {program: TestProgram; screen: Screen} | undefined

/** Screen.start, on a TestProgram instead of the real terminal. */
function useTestScreen(calls?: string[], size = {cols: 20, rows: 3}) {
  Screen.start = (async (view: View, options?: {exit?: () => void}) => {
    calls?.push('screen')
    const program = new TestProgram(size)
    const screen = new Screen(program, view, {exit: options?.exit})
    screen.start()
    started = {program, screen}
    return [screen, program, view]
  }) as unknown as typeof Screen.start
}

afterEach(() => {
  Screen.start = originalStart
  started?.screen.stop()
  started = undefined
  vi.restoreAllMocks()
})

describe('run', () => {
  it('passes the size and app flags to init', async () => {
    useTestScreen()
    const elm = fakeElm()
    await run(elm.main, {
      flags: {name: 'world'},
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
    })
    expect(elm.flags).toEqual({
      teaui: {protocol: 1, width: 20, height: 3},
      app: {name: 'world'},
    })
  })

  it('passes the height of a fixed-height inline display to init', async () => {
    useTestScreen()
    const elm = fakeElm()
    await run(elm.main, {
      mode: 'interactive',
      interceptConsole: false,
      screen: {display: {mode: 'inline', height: 5}},
    })
    expect(elm.flags).toMatchObject({teaui: {height: 5}})
  })

  it('renders the first tree, sent from init', async () => {
    useTestScreen()
    const elm = fakeElm()
    await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
    })
    await settle()
    expect(started!.program.terminal.textContent()).toBe('hello')
  })

  it('hands over the ports after init and before the screen starts', async () => {
    const elm = fakeElm()
    useTestScreen(elm.calls)
    await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
      ports(ports) {
        elm.calls.push(`ports:${Object.keys(ports).sort().join(',')}`)
      },
    })
    expect(elm.calls).toEqual([
      'init',
      'ports:appPort,teauiIn,teauiOut,teauiResize',
      'subscribe',
      'screen',
    ])
  })

  it('sends the size when it differs from the size init saw', async () => {
    useTestScreen(undefined, {cols: 30, rows: 4})
    const elm = fakeElm()
    await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
    })
    await settle()
    await settle()
    expect(elm.resizes).toEqual([{width: 30, height: 4}])
  })

  it('does not send the size to a program without TeaUI.onResize', async () => {
    useTestScreen(undefined, {cols: 30, rows: 4})
    const elm = fakeElm({resizePort: false})
    await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
    })
    await settle()
    await settle()
    expect(elm.resizes).toEqual([])
    expect(started!.program.terminal.textContent()).toBe('hello')
  })

  it('fails clearly for a program without the TeaUI ports', async () => {
    await expect(
      run({init: () => ({ports: {}})}, {mode: 'interactive'}),
    ).rejects.toThrow(/teauiOut and teauiIn ports/)
  })

  it('stops the screen and reports the error when Elm crashes', async () => {
    useTestScreen()
    const elm = fakeElm({
      tree: {
        t: 'tui-button',
        p: {title: 'Go', hotKey: 'g'},
        on: ['onClick'],
      },
    })
    const exit = vi.fn()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const running = await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
      screen: {exit},
    })
    await settle()
    const crash = new Error('Elm crashed in update')
    running.app.ports!.teauiIn.send = () => {
      throw crash
    }
    started!.program.sendEvent({
      type: 'key',
      name: 'g',
      char: 'g',
      full: 'g',
      ctrl: false,
      alt: false,
      gui: false,
      shift: false,
    })
    await settle()
    expect(exit).toHaveBeenCalledOnce()
    expect(error).toHaveBeenCalledWith(crash)
  })

  it('logs every message to the debug file', async () => {
    const {mkdtempSync, readFileSync} = await import('node:fs')
    const {tmpdir} = await import('node:os')
    const {join} = await import('node:path')
    const file = join(mkdtempSync(join(tmpdir(), 'teaui-elm-debug-')), 'log')
    useTestScreen()
    const elm = fakeElm({
      tree: {t: 'tui-button', p: {title: 'Go', hotKey: 'g'}, on: ['onClick']},
    })
    await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
      debug: file,
    })
    await settle()
    started!.program.sendEvent({
      type: 'key',
      name: 'g',
      char: 'g',
      full: 'g',
      ctrl: false,
      alt: false,
      gui: false,
      shift: false,
    })
    await settle()
    await new Promise(resolve => setTimeout(resolve, 20))
    const lines = readFileSync(file, 'utf8')
      .trim()
      .split('\n')
      .map(line => JSON.parse(line))
    expect(
      lines.map(({direction, message}) => [
        direction,
        message.type ?? 'events',
      ]),
    ).toEqual([
      ['fromElm', 'render'],
      ['toElm', 'events'],
    ])
  })

  it('exits when Elm sends exit', async () => {
    useTestScreen()
    const elm = fakeElm()
    const exit = vi.fn()
    await run(elm.main, {
      size: {width: 20, height: 3},
      mode: 'interactive',
      interceptConsole: false,
      screen: {exit},
    })
    elm.emit({type: 'exit', code: 0})
    await settle()
    expect(exit).toHaveBeenCalledOnce()
  })

  describe('once', () => {
    it('prints the first frame, as tall as the view, without a screen', async () => {
      const write = vi
        .spyOn(process.stdout, 'write')
        .mockImplementation(() => true)
      const elm = fakeElm({
        tree: {
          t: 'tui-stack',
          p: {direction: 'down'},
          c: [
            {t: 'elm-text', p: {text: 'one'}},
            {t: 'elm-text', p: {text: 'two'}},
          ],
        },
      })
      const result = await run(elm.main, {
        size: {width: 10, height: 24},
        mode: 'once',
      })
      expect(write).toHaveBeenCalledOnce()
      const printed = String(write.mock.calls[0][0])
      // two rows: the frame is as tall as the view, not the terminal
      expect(printed.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, '').trim()).toMatch(
        /^one\s+two$/,
      )
      expect(result.output).toBeTruthy()
    })
  })
})

describe('loadElm', () => {
  const compiled = `(function(scope){
    scope['Elm'] = {Main: {init: function() { return {ports: {}} }}};
  }(this));`

  it('evaluates compiled Elm with a scope for this', () => {
    const Elm = evaluateElm(compiled)
    expect(typeof Elm.Main.init).toBe('function')
  })

  it('reads a file', async () => {
    const {mkdtemp, writeFile} = await import('node:fs/promises')
    const {tmpdir} = await import('node:os')
    const {join} = await import('node:path')
    const dir = await mkdtemp(join(tmpdir(), 'teaui-elm-'))
    const file = join(dir, 'main.js')
    await writeFile(file, compiled)
    const Elm = await loadElm(file)
    expect(Elm.Main.init()).toEqual({ports: {}})
  })

  it('fails for a file without Elm modules', () => {
    expect(() => evaluateElm('1 + 1')).toThrow(/did not define any Elm/)
  })
})
