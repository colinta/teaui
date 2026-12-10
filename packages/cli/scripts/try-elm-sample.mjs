#!/usr/bin/env node
// Compiles one Elm example and prints its first frame, for writing examples:
//
//     node scripts/try-elm-sample.mjs Button 24 3
//     node scripts/try-elm-sample.mjs Button 24 3 --keys c,c   # then press keys
//
// Compare with the React example: node .dist/bin.js example button --react

import {execFileSync} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {HeadlessProgram, Screen, removeAnsi} from '@teaui/core'
import {loadElm, run} from '@teaui/elm'
import {SAMPLES_DIR as DEFAULT_SAMPLES_DIR} from './elm-samples.mjs'

// ELM_SAMPLES_DIR: compile from a copy of the samples directory instead
const SAMPLES_DIR = process.env.ELM_SAMPLES_DIR || DEFAULT_SAMPLES_DIR

const [module, width = '40', height = '10', ...rest] = process.argv.slice(2)
if (!module) {
  console.error(
    'usage: try-elm-sample.mjs <Module> [width] [height] [--keys a,b]',
  )
  process.exit(1)
}
const keysIndex = rest.indexOf('--keys')
const keys = keysIndex === -1 ? [] : rest[keysIndex + 1].split(',')

const output = join(mkdtempSync(join(tmpdir(), 'teaui-try-')), 'sample.js')
execFileSync(
  process.env.ELM || 'elm',
  ['make', `Samples/${module}.elm`, '--output', output],
  {
    cwd: SAMPLES_DIR,
    stdio: ['ignore', 'ignore', 'inherit'],
  },
)
const Elm = await loadElm(output)

let program
Screen.start = async view => {
  program = new HeadlessProgram({cols: +width, rows: +height})
  const screen = new Screen(program, view, {isFocused: false})
  screen.start()
  return [screen, program, view]
}
const running = await run(Elm.Samples[module], {
  mode: 'interactive',
  interceptConsole: false,
  size: {width: +width, height: +height},
  screen: {exit() {}},
})
const settle = () => new Promise(resolve => setTimeout(resolve, 50))
await settle()
for (const key of keys) {
  running.screen.dispatch({
    type: 'key',
    name: key,
    char: key.length === 1 ? key : '',
    full: key,
    ctrl: false,
    alt: false,
    gui: false,
    shift: false,
  })
  await settle()
}
running.screen.render()
console.log(removeAnsi(running.screen.snapshot?.() ?? program.terminal.output))
running.stop()
process.exit(0)
