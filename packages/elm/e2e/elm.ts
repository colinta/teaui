import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

export const PACKAGE_DIR = fileURLToPath(new URL('..', import.meta.url))

/**
 * The Elm compiler: `$ELM`, `elm` on the PATH, or the npm package. Returns
 * undefined when none of them runs (tests that need it are skipped).
 */
export function findElm(): string | undefined {
  const candidates = [
    process.env.ELM,
    'elm',
    join(PACKAGE_DIR, 'node_modules/.bin/elm'),
  ].filter((candidate): candidate is string => Boolean(candidate))
  for (const candidate of candidates) {
    if (candidate.includes('/') && !existsSync(candidate)) {
      continue
    }
    try {
      const version = execFileSync(candidate, ['--version'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      if (version.startsWith('0.19')) {
        return candidate
      }
    } catch {
      // not installed, or not allowed to run
    }
  }
  return undefined
}

export const ELM = findElm()

if (!ELM) {
  console.warn(
    '@teaui/elm: skipping tests that compile Elm; set $ELM or put elm 0.19 on the PATH',
  )
}

/**
 * Compiles `entry` (relative to `dir`, which has the elm.json) to `output`.
 */
export function compileElm(
  dir: string,
  entries: string[],
  output: string,
  {optimize = false} = {},
) {
  execFileSync(
    ELM!,
    [
      'make',
      ...entries,
      '--output',
      output,
      ...(optimize ? ['--optimize'] : []),
    ],
    {cwd: dir, stdio: ['ignore', 'pipe', 'pipe']},
  )
}
