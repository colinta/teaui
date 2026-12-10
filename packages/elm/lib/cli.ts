import {type ChildProcess, spawn, spawnSync} from 'node:child_process'
import {existsSync, readFileSync, watch, type FSWatcher} from 'node:fs'
import {dirname, join, resolve} from 'node:path'

/**
 * `teaui-elm build` and `teaui-elm dev`: run `elm make`, and (for dev)
 * restart the program whenever an Elm file changes.
 */

export interface BuildOptions {
  entry: string
  output: string
  optimize: boolean
  cwd: string
}

export interface DevOptions extends BuildOptions {
  run: string
}

const USAGE = `\
Usage:
  teaui-elm build [entry] [--output file] [--optimize]
  teaui-elm dev [entry] [--output file] [--run script]

  entry       the Elm module with main (default: src/Main.elm)
  --output    where to write the compiled JavaScript (default: build/main.js)
  --optimize  compile with elm make --optimize
  --run       the script that starts the program (default: run.mjs)

The Elm compiler is $ELM, elm on the PATH, or node_modules/.bin/elm.
`

export function parseArgs(
  argv: string[],
):
  | {command: 'build'; options: BuildOptions}
  | {command: 'dev'; options: DevOptions}
  | {command: 'help'} {
  const [command, ...rest] = argv
  if (command !== 'build' && command !== 'dev') {
    return {command: 'help'}
  }

  const options: DevOptions = {
    entry: 'src/Main.elm',
    output: 'build/main.js',
    optimize: false,
    run: 'run.mjs',
    cwd: process.cwd(),
  }
  for (let index = 0; index < rest.length; index++) {
    const arg = rest[index]
    switch (arg) {
      case '--output':
      case '-o':
        options.output = requireValue(rest, ++index, arg)
        break
      case '--run':
        options.run = requireValue(rest, ++index, arg)
        break
      case '--optimize':
        options.optimize = true
        break
      case '--help':
      case '-h':
        return {command: 'help'}
      default:
        if (arg.startsWith('-')) {
          throw new Error(`Unknown option: ${arg}\n\n${USAGE}`)
        }
        options.entry = arg
    }
  }
  return {command, options}
}

function requireValue(args: string[], index: number, option: string) {
  const value = args[index]
  if (value === undefined) {
    throw new Error(`${option} needs a value`)
  }
  return value
}

export function usage() {
  return USAGE
}

export function findElmCompiler(cwd: string): string {
  const candidates = [
    process.env.ELM,
    'elm',
    join(cwd, 'node_modules/.bin/elm'),
  ].filter((candidate): candidate is string => Boolean(candidate))
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ['--version'], {encoding: 'utf8'})
    if (result.status === 0) {
      return candidate
    }
  }
  throw new Error(
    'Could not run the Elm compiler. Install it (npm install --save-dev elm), or set $ELM.',
  )
}

/**
 * Runs `elm make`, printing its errors. Returns whether it succeeded.
 */
export function build(
  options: BuildOptions,
  elm = findElmCompiler(options.cwd),
) {
  const result = spawnSync(
    elm,
    [
      'make',
      options.entry,
      '--output',
      options.output,
      ...(options.optimize ? ['--optimize'] : []),
    ],
    {cwd: options.cwd, stdio: 'inherit'},
  )
  return result.status === 0
}

/**
 * The directories `elm.json` compiles from, to watch for changes.
 */
export function sourceDirectories(cwd: string): string[] {
  const elmJson = findUp(cwd, 'elm.json')
  if (!elmJson) {
    return [cwd]
  }
  const {'source-directories': directories = ['src']} = JSON.parse(
    readFileSync(elmJson, 'utf8'),
  ) as {'source-directories'?: string[]}
  return directories.map(directory => resolve(dirname(elmJson), directory))
}

function findUp(start: string, file: string): string | undefined {
  let dir = resolve(start)
  for (;;) {
    const candidate = join(dir, file)
    if (existsSync(candidate)) {
      return candidate
    }
    const parent = dirname(dir)
    if (parent === dir) {
      return undefined
    }
    dir = parent
  }
}

/**
 * Builds, starts `options.run`, and restarts it when an Elm file changes.
 * Resolves when interrupted.
 */
export function dev(options: DevOptions): Promise<void> {
  const elm = findElmCompiler(options.cwd)
  let child: ChildProcess | undefined
  let restartTimer: ReturnType<typeof setTimeout> | undefined
  let isStopping = false

  const start = () => {
    if (!build(options, elm)) {
      console.error('\nteaui-elm: waiting for changes…')
      return
    }
    child = spawn(process.execPath, [options.run], {
      cwd: options.cwd,
      stdio: 'inherit',
    })
    child.on('exit', code => {
      child = undefined
      if (!isStopping && code !== null) {
        console.info(
          `\nteaui-elm: the program exited (${code}); waiting for changes…`,
        )
      }
    })
  }

  const restart = () => {
    if (child) {
      const running = child
      running.once('exit', start)
      running.kill('SIGTERM')
    } else {
      start()
    }
  }

  const watchers: FSWatcher[] = sourceDirectories(options.cwd)
    .filter(directory => existsSync(directory))
    .map(directory =>
      watch(directory, {recursive: true}, (_event, file) => {
        if (!file?.toString().endsWith('.elm')) {
          return
        }
        clearTimeout(restartTimer)
        restartTimer = setTimeout(restart, 100)
      }),
    )

  start()

  return new Promise(resolvePromise => {
    const stop = () => {
      isStopping = true
      for (const watcher of watchers) {
        watcher.close()
      }
      clearTimeout(restartTimer)
      if (child) {
        child.once('exit', () => resolvePromise())
        child.kill('SIGTERM')
      } else {
        resolvePromise()
      }
    }
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
  })
}

export async function main(argv: string[]) {
  const parsed = parseArgs(argv)
  switch (parsed.command) {
    case 'help':
      process.stdout.write(USAGE)
      return 0
    case 'build':
      return build(parsed.options) ? 0 : 1
    case 'dev':
      await dev(parsed.options)
      return 0
  }
}
