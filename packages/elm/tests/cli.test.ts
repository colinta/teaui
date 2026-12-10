import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {describe, expect, it} from 'vitest'
import {parseArgs, sourceDirectories} from '../lib/cli.js'

describe('teaui-elm', () => {
  describe('parseArgs', () => {
    it('defaults the entry, output, and run script', () => {
      expect(parseArgs(['dev'])).toMatchObject({
        command: 'dev',
        options: {
          entry: 'src/Main.elm',
          output: 'build/main.js',
          optimize: false,
          run: 'run.mjs',
        },
      })
    })

    it('reads the entry and options', () => {
      expect(
        parseArgs(['build', 'src/App.elm', '--output', 'out.js', '--optimize']),
      ).toMatchObject({
        command: 'build',
        options: {entry: 'src/App.elm', output: 'out.js', optimize: true},
      })
      expect(parseArgs(['dev', '--run', 'start.mjs'])).toMatchObject({
        options: {run: 'start.mjs'},
      })
    })

    it('shows help for no command, an unknown command, or --help', () => {
      expect(parseArgs([])).toEqual({command: 'help'})
      expect(parseArgs(['serve'])).toEqual({command: 'help'})
      expect(parseArgs(['build', '--help'])).toEqual({command: 'help'})
    })

    it('rejects unknown options and missing values', () => {
      expect(() => parseArgs(['build', '--fast'])).toThrow(/Unknown option/)
      expect(() => parseArgs(['build', '--output'])).toThrow(/needs a value/)
    })
  })

  describe('sourceDirectories', () => {
    it('reads them from the nearest elm.json, relative to it', () => {
      const dir = mkdtempSync(join(tmpdir(), 'teaui-elm-cli-'))
      writeFileSync(
        join(dir, 'elm.json'),
        JSON.stringify({'source-directories': ['src', '../shared']}),
      )
      mkdirSync(join(dir, 'src'))
      expect(sourceDirectories(join(dir, 'src'))).toEqual([
        join(dir, 'src'),
        join(dir, '../shared'),
      ])
    })
  })
})
