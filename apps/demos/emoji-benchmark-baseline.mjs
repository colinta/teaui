// Load the original render buffer and Unicode predicate for a before/after
// benchmark, without modifying the checkout or swapping installed packages.
// Only module loading changes; the measured frames use the same screensaver.
import {execFileSync} from 'node:child_process'
import {fileURLToPath, pathToFileURL} from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../../', import.meta.url))
const baseline = process.env.TEAUI_BENCHMARK_BASELINE
if (!baseline) {
  throw new Error('Set TEAUI_BENCHMARK_BASELINE to the pre-fix Git commit')
}
const sources = new Map()
for (const [compiled, source] of [
  ['packages/core/.dist/Buffer.js', 'packages/core/lib/Buffer.ts'],
  ['packages/term/.dist/unicode.js', 'packages/term/src/unicode.ts'],
]) {
  let text = execFileSync('git', ['show', `${baseline}:${source}`], {
    cwd: root,
    encoding: 'utf8',
  })
  if (
    source.endsWith('unicode.ts') &&
    !text.includes('export function hasUncertainWidth(')
  ) {
    // The current barrel requests the new name. Preserve the old predicate's
    // behavior while satisfying this otherwise-unused compatibility export.
    text += '\nexport const hasUncertainWidth = isAnnoyingWidth\n'
  }
  sources.set(
    pathToFileURL(`${root}/${compiled}`).href,
    ts.transpileModule(text, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ES2022,
      },
    }).outputText,
  )
}

export async function load(url, context, nextLoad) {
  const source = sources.get(url)
  if (source !== undefined) {
    return {format: 'module', source, shortCircuit: true}
  }
  return nextLoad(url, context)
}
