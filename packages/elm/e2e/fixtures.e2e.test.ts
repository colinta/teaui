import {describe, expect, it} from 'vitest'
// @ts-expect-error untyped script
import {encodeFixtures, readFixtures} from '../scripts/fixtures.mjs'
import {ELM} from './elm.js'

describe.skipIf(!ELM)('contract fixtures', () => {
  it('match what the Elm encoder produces (run bun run fixtures)', async () => {
    expect(readFixtures()).toEqual(await encodeFixtures(ELM))
  }, 120_000)
})
