import {createWriteStream, type WriteStream} from 'node:fs'
import {
  interceptConsoleLog,
  renderToAnsi,
  Screen,
  type ScreenOptions,
  Size,
} from '@teaui/core'
import {ElmHost} from './host.js'
import type {ElmApp, ElmMain, ElmPort, ElmPorts} from './loadElm.js'
import {
  type Flags,
  isOutMessage,
  type OutMessage,
  PORT_IN,
  PORT_OUT,
  PORT_RESIZE,
  PROTOCOL_VERSION,
} from './protocol.js'
import {ElmRoot} from './root.js'

export interface RunOptions {
  /** Passed to the Elm program's `init` as its flags. */
  flags?: unknown
  screen?: Partial<ScreenOptions>
  /**
   * Receives the app's ports right after `init`, before the screen starts,
   * so that no command sent from `init` is missed.
   */
  ports?: (ports: ElmPorts) => void
  /**
   * The size reported to `init`. Defaults to the size of stdout, or the height
   * of an inline display with a fixed height.
   */
  size?: {width: number; height: number}
  /**
   * `interactive` starts a screen. `once` prints the first frame to stdout and
   * returns, for pipes and CI. `auto` (the default) picks `once` when stdin or
   * stdout is not a TTY, `CI` is set, or `TERM=dumb`.
   */
  mode?: 'auto' | 'interactive' | 'once'
  /**
   * Appends every protocol message to this file, one JSON object per line.
   * Defaults to `$TEAUI_ELM_DEBUG`.
   */
  debug?: string
  /**
   * Captures `console.log` (and so Elm's `Debug.log`) while the screen runs,
   * and prints it after the screen exits. Defaults to true.
   */
  interceptConsole?: boolean
}

export interface Running {
  screen: Screen
  root: ElmRoot
  app: ElmApp
  host: ElmHost
  /** Stops the screen and detaches from the Elm program. */
  stop(): void
}

export interface RanOnce {
  app: ElmApp
  /** The frame, with ANSI codes, as written to stdout. */
  output: string
}

/**
 * Starts an Elm program built with `TeaUI.program`, and runs it in a TeaUI
 * screen.
 *
 *     const Elm = await loadElm(new URL('./build/main.js', import.meta.url))
 *     await run(Elm.Main, {flags: {name: 'world'}})
 */
export async function run(
  main: ElmMain,
  options: RunOptions & {mode: 'once'},
): Promise<RanOnce>
export async function run(
  main: ElmMain,
  options?: RunOptions,
): Promise<Running | RanOnce>
export async function run(
  main: ElmMain,
  options: RunOptions = {},
): Promise<Running | RanOnce> {
  const size = options.size ?? startingSize(options.screen?.display)
  const flags: Flags = {
    teaui: {protocol: PROTOCOL_VERSION, ...size},
    app: options.flags ?? null,
  }

  // init runs before the screen starts, so that a crash in init (or in the
  // flags decoder) prints to a normal terminal
  const app = main.init({flags})
  const ports = programPorts(app)
  options.ports?.(app.ports ?? {})

  const log = debugLog(options.debug ?? process.env.TEAUI_ELM_DEBUG)
  const mode = options.mode ?? 'auto'
  if (mode === 'once' || (mode === 'auto' && !isInteractive())) {
    return runOnce(app, ports, size, log)
  }

  // collect messages that arrive while the screen starts
  const early: OutMessage[] = []
  let host: ElmHost | undefined
  const receive = (value: unknown) => {
    if (!isOutMessage(value)) {
      return
    }
    if (host) {
      host.receive(value)
    } else {
      early.push(value)
    }
  }
  ports.out.subscribe!(receive)

  let exitCode = 0
  let failure: unknown
  const userExit = options.screen?.exit
  const root = new ElmRoot(size, nextSize => ports.resize?.send?.(nextSize))
  const [screen] = await Screen.start(root, {
    ...options.screen,
    exit() {
      if (failure !== undefined) {
        console.error(failure)
      }
      if (userExit) {
        userExit()
      } else {
        exitProcess(exitCode)
      }
    },
  })

  if (options.interceptConsole ?? true) {
    interceptConsoleLog()
  }

  const startedHost = new ElmHost({
    root,
    send: message => ports.in.send!(message),
    render: () => screen.render(),
    requestFocus: view => screen.requestFocus(view),
    exit(code) {
      exitCode = code
      screen.exit()
    },
    onError(error) {
      failure = error
      exitCode = 1
      startedHost.stop()
      screen.exit()
    },
    log,
  })
  host = startedHost
  for (const message of early) {
    startedHost.receive(message)
  }

  return {
    screen,
    root,
    app,
    host: startedHost,
    stop() {
      startedHost.stop()
      ports.out.unsubscribe?.(receive)
      screen.stop()
    },
  }
}

interface ProgramPorts {
  out: ElmPort
  in: ElmPort
  resize: ElmPort | undefined
}

function programPorts(app: ElmApp): ProgramPorts {
  const ports = app.ports ?? {}
  const out = ports[PORT_OUT]
  const incoming = ports[PORT_IN]
  if (!out?.subscribe || !incoming?.send) {
    throw new Error(
      `This Elm program does not use the ${PORT_OUT} and ${PORT_IN} ports. ` +
        'Is its main a TeaUI.program, and is the @teaui/elm source directory in elm.json?',
    )
  }
  return {out, in: incoming, resize: ports[PORT_RESIZE]}
}

/**
 * Renders the first frame without a screen, for output that is not a
 * terminal. The frame is as tall as the view wants to be.
 */
async function runOnce(
  app: ElmApp,
  ports: ProgramPorts,
  size: {width: number; height: number},
  log: ReturnType<typeof debugLog>,
): Promise<RanOnce> {
  const root = new ElmRoot(size, () => {})
  let resolveRendered: () => void
  let rejectRendered: (error: unknown) => void
  const rendered = new Promise<void>((resolve, reject) => {
    resolveRendered = resolve
    rejectRendered = reject
  })
  const host = new ElmHost({
    root,
    send: message => ports.in.send!(message),
    render: () => resolveRendered(),
    requestFocus: () => {},
    exit: () => resolveRendered(),
    onError: error => rejectRendered(error),
    log,
  })
  const receive = (value: unknown) => {
    if (isOutMessage(value)) {
      host.receive(value)
    }
  }
  ports.out.subscribe!(receive)
  try {
    await rendered
  } finally {
    host.stop()
    ports.out.unsubscribe?.(receive)
  }

  const height = Math.max(
    1,
    root.children[0]?.naturalSize(new Size(size.width, ONCE_MAX_HEIGHT))
      .height ?? 1,
  )
  const output = renderToAnsi(root, {width: size.width, height})
  process.stdout.write(output.endsWith('\n') ? output : `${output}\n`)
  return {app, output}
}

const ONCE_MAX_HEIGHT = 1000

export function isInteractive(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return (
    Boolean(process.stdout.isTTY) &&
    Boolean(process.stdin.isTTY) &&
    !env.CI &&
    env.TERM !== 'dumb'
  )
}

function terminalSize() {
  return {
    width: process.stdout.columns || 80,
    height: process.stdout.rows || 24,
  }
}

/**
 * The size the program will draw in, as far as it is known before the screen
 * starts: an inline region with a fixed height is that tall. A natural height
 * is not known until the view renders, and arrives through onResize.
 */
function startingSize(display: ScreenOptions['display']) {
  const terminal = terminalSize()
  if (display?.mode === 'inline' && typeof display.height === 'number') {
    return {...terminal, height: Math.min(display.height, terminal.height)}
  }
  return terminal
}

function debugLog(file: string | undefined) {
  if (!file) {
    return undefined
  }
  let stream: WriteStream | undefined
  return (direction: 'fromElm' | 'toElm', message: unknown) => {
    stream ??= createWriteStream(file, {flags: 'a'})
    stream.write(`${JSON.stringify({time: Date.now(), direction, message})}\n`)
  }
}

function exitProcess(code: number) {
  const stdout = process.stdout
  const exit = () => process.exit(code)
  if (stdout.writable && !stdout.writableEnded) {
    // wait for the terminal teardown to drain
    stdout.write('', exit)
  } else {
    setTimeout(exit, 0)
  }
}
