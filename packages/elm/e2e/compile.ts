import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadElm, type ElmModules} from '../lib/loadElm.js'
import {compileElm, PACKAGE_DIR} from './elm.js'

/**
 * Compiles an example (or any directory with an elm.json) to a temporary
 * file and loads it.
 */
export async function compileExample(
  dir: string,
  entries = ['src/Main.elm'],
): Promise<ElmModules> {
  const output = join(mkdtempSync(join(tmpdir(), 'teaui-elm-')), 'main.js')
  compileElm(join(PACKAGE_DIR, dir), entries, output)
  return loadElm(output)
}
