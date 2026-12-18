#!/usr/bin/env node
// Encodes the sample views in fixtures/src/Fixtures.elm with the real Elm
// encoder, and writes them to fixtures/*.json for the host's contract tests.
//
//     bun run fixtures          # write the files
//     bun run fixtures --check  # fail if they are out of date

import {execFileSync} from 'node:child_process'
import {mkdtempSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const FIXTURES_DIR = fileURLToPath(new URL('../fixtures', import.meta.url))

export async function encodeFixtures(elm = process.env.ELM || 'elm') {
  const output = join(mkdtempSync(join(tmpdir(), 'teaui-fixtures-')), 'f.js')
  execFileSync(elm, ['make', 'src/Fixtures.elm', '--output', output], {
    cwd: FIXTURES_DIR,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  const scope = {}
  new Function(readFileSync(output, 'utf8')).call(scope)
  const app = scope.Elm.Fixtures.init()
  const samples = await new Promise(resolve =>
    app.ports.fixtures.subscribe(resolve),
  )
  return Object.fromEntries(
    samples.map(({name, ...sample}) => [
      `${name}.json`,
      `${JSON.stringify(sample, null, 2)}\n`,
    ]),
  )
}

export function readFixtures() {
  return Object.fromEntries(
    readdirSync(FIXTURES_DIR)
      .filter(file => file.endsWith('.json') && file !== 'elm.json')
      .map(file => [file, readFileSync(join(FIXTURES_DIR, file), 'utf8')]),
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = await encodeFixtures()
  if (process.argv.includes('--check')) {
    const existing = readFixtures()
    const stale = Object.keys({...files, ...existing}).filter(
      file => files[file] !== existing[file],
    )
    if (stale.length) {
      console.error(`Out of date: ${stale.join(', ')}. Run bun run fixtures.`)
      process.exit(1)
    }
  } else {
    for (const [file, json] of Object.entries(files)) {
      writeFileSync(join(FIXTURES_DIR, file), json)
    }
    console.info(`Wrote ${Object.keys(files).length} fixtures`)
  }
}
