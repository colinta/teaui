import fs from 'node:fs'
import tty from 'node:tty'
import {parseArgs} from 'node:util'

import {Screen, type ScreenDisplay} from '@teaui/core'

import {JsonView} from './JsonView.js'

export interface CliOptions {
  file: string | undefined
  depth: number | undefined
  fullscreen: boolean
  help: boolean
}

export const USAGE = `Usage: teason [options] [file]

Explore JSON as a collapsible tree. Click a key to build a jq filter; the
selected filter is printed when you quit.

  cat data.json | teason
  teason data.json

Options:
  -d, --depth <n>   Collapse objects/arrays at depth <n> and deeper
  -f, --fullscreen  Use the alternate screen instead of rendering inline
  -h, --help        Show this help

Keys:
  ↑↓ / j k     move           ←→ / h l   fold / unfold
  space        toggle fold    enter      select (build jq filter)
  esc          clear filter   q          quit
`

export function parseCliArgs(argv: string[]): CliOptions {
  const {values, positionals} = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      depth: {type: 'string', short: 'd'},
      fullscreen: {type: 'boolean', short: 'f'},
      inline: {type: 'boolean', short: 'i'},
      help: {type: 'boolean', short: 'h'},
    },
  })

  if (positionals.length > 1) {
    throw new Error(`Expected at most one file, got ${positionals.length}`)
  }

  let depth: number | undefined
  if (values.depth !== undefined) {
    depth = Number(values.depth)
    if (!Number.isInteger(depth) || depth < 0) {
      throw new Error(`Invalid --depth: ${values.depth}`)
    }
  }

  const file = positionals[0]
  return {
    file: file === '-' ? undefined : file,
    depth,
    // inline is the default; --inline is accepted for symmetry
    fullscreen: (values.fullscreen ?? false) && !values.inline,
    help: values.help ?? false,
  }
}

export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`Invalid JSON: ${message}`)
  }
}

async function readInput(file: string | undefined): Promise<string> {
  if (file !== undefined) {
    return fs.promises.readFile(file, 'utf8')
  }

  if (process.stdin.isTTY) {
    throw new Error('No input: pipe JSON to teason, or pass a file')
  }

  const chunks: Buffer[] = []
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}

/**
 * JSON usually arrives on stdin (and the jq command is printed to stdout), so
 * the UI talks to the controlling terminal directly.
 */
function terminalStreams() {
  const stdin = process.stdin.isTTY
    ? process.stdin
    : new tty.ReadStream(fs.openSync(TTY_PATH, 'r'))
  const stdout = process.stdout.isTTY
    ? process.stdout
    : new tty.WriteStream(fs.openSync(TTY_PATH, 'w'))
  return {stdin, stdout}
}

export async function main(argv: string[]) {
  let options: CliOptions
  let value: unknown
  try {
    options = parseCliArgs(argv)
    if (options.help) {
      process.stdout.write(USAGE)
      return
    }
    value = parseJson(await readInput(options.file))
  } catch (error) {
    process.stderr.write(
      `teason: ${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exitCode = 1
    return
  }

  const view = new JsonView({
    value,
    depth: options.depth,
    onExit: () => screen.exit(),
  })

  const display: ScreenDisplay = options.fullscreen
    ? {mode: 'fullscreen'}
    : {mode: 'inline', height: 'natural'}

  const [screen] = await Screen.start(view, {
    display,
    terminal: terminalStreams(),
    exit() {
      const command = view.jqCommand
      if (command) {
        process.stdout.write(`${command}\n`, () => process.exit(0))
      } else {
        process.exit(0)
      }
    },
  })
}

const TTY_PATH = '/dev/tty'
