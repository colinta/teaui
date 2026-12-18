#!/usr/bin/env node
// Compiles the Elm component examples (lib/examples/samples/elm/Samples/*.elm)
// into one bundle, lib/examples/samples/elm/samples.js. The bundle is
// committed, so that `teaui example <name> --elm` runs without an Elm
// compiler.
//
//     bun run elm-samples          # write the bundle
//     bun run elm-samples --check  # fail if it is out of date

import {execFileSync} from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

export const SAMPLES_DIR = fileURLToPath(
  new URL('../lib/examples/samples/elm', import.meta.url),
)
export const BUNDLE = join(SAMPLES_DIR, 'samples.js')

export function sampleModules() {
  return readdirSync(join(SAMPLES_DIR, 'Samples'))
    .filter(file => file.endsWith('.elm'))
    .sort()
}

export function compileSamples(elm = process.env.ELM || 'elm') {
  const output = join(
    mkdtempSync(join(tmpdir(), 'teaui-samples-')),
    'samples.js',
  )
  execFileSync(
    elm,
    [
      'make',
      ...sampleModules().map(file => `Samples/${file}`),
      '--optimize',
      '--output',
      output,
    ],
    {cwd: SAMPLES_DIR, stdio: ['ignore', 'ignore', 'inherit']},
  )
  return readFileSync(output, 'utf8')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bundle = compileSamples()
  if (process.argv.includes('--check')) {
    if (!existsSync(BUNDLE) || readFileSync(BUNDLE, 'utf8') !== bundle) {
      console.error('samples.js is out of date. Run bun run elm-samples.')
      process.exit(1)
    }
  } else {
    writeFileSync(BUNDLE, bundle)
    console.info(`Compiled ${sampleModules().length} Elm examples`)
  }
}
