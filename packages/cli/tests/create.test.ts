import {existsSync, mkdtempSync, readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {create} from '../lib/index.js'

describe('create', () => {
  const cwd = process.cwd()
  afterEach(() => {
    process.chdir(cwd)
    vi.restoreAllMocks()
  })

  it('creates an Elm app, with its source directory and dotfiles', async () => {
    vi.spyOn(console, 'info').mockImplementation(() => {})
    const dir = mkdtempSync(join(tmpdir(), 'teaui-create-'))
    process.chdir(dir)
    await create('my-app', {
      framework: 'elm',
      templates: new URL('../frameworks', import.meta.url).pathname,
    })

    const app = join(dir, 'my-app')
    expect(
      JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')),
    ).toMatchObject({
      name: 'my-app',
      dependencies: {'@teaui/elm': 'latest'},
    })
    expect(readFileSync(join(app, 'src/Main.elm'), 'utf8')).toContain(
      'module Main exposing (main)',
    )
    expect(readFileSync(join(app, 'run.mjs'), 'utf8')).toContain(
      "flags: {name: 'my-app'}",
    )
    expect(existsSync(join(app, '.gitignore'))).toBe(true)
    expect(existsSync(join(app, 'gitignore'))).toBe(false)
    const elmJson = JSON.parse(readFileSync(join(app, 'elm.json'), 'utf8'))
    expect(elmJson['source-directories']).toContain(
      'node_modules/@teaui/elm/elm/src',
    )
  })
})
