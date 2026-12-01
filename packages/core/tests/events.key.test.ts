import {describe, expect, it} from 'vitest'
import type {NamedKey} from '@teaui/term'
import {underline} from '../lib/ansi.js'
import {match, styleTextForHotKey, toHotKeyDef} from '../lib/events/key.js'
import {translateTermKeyEvent} from '../lib/events/translate.js'

const NO_MODIFIERS = {ctrl: false, alt: false, gui: false, shift: false}

const NAMED_KEYS = [
  'backspace',
  'delete',
  'down',
  'end',
  'escape',
  'f1',
  'f2',
  'f3',
  'f4',
  'f5',
  'f6',
  'f7',
  'f8',
  'f9',
  'f10',
  'f11',
  'f12',
  'home',
  'insert',
  'left',
  'pagedown',
  'pageup',
  'return',
  'right',
  'space',
  'tab',
  'up',
] satisfies NamedKey[]

describe('toHotKeyDef', () => {
  it.each(NAMED_KEYS)(
    'matches %s using the event name, not its display symbol',
    key => {
      const definition = toHotKeyDef(key)
      const event = translateTermKeyEvent({type: 'key', key, ...NO_MODIFIERS})
      expect(definition.char).toBe(key)
      expect(match(definition, event)).toBe(true)
    },
  )

  it.each([
    ['esc', 'escape'],
    ['escape', 'escape'],
    ['ESC', 'escape'],
    ['Escape', 'escape'],
    ['enter', 'return'],
    ['return', 'return'],
  ] as const)('normalizes %s to %s', (input, name) => {
    const event = translateTermKeyEvent({
      type: 'key',
      key: name,
      ...NO_MODIFIERS,
    })
    expect(toHotKeyDef(input).char).toBe(name)
    expect(match(toHotKeyDef(input), event)).toBe(true)
  })

  it('preserves modifiers when normalizing aliases', () => {
    const definition = toHotKeyDef('C-A-G-S-esc')
    expect(definition).toEqual({
      char: 'escape',
      ctrl: true,
      alt: true,
      gui: true,
      shift: true,
    })
    const event = translateTermKeyEvent({
      type: 'key',
      key: 'escape',
      ctrl: true,
      alt: true,
      gui: true,
      shift: true,
    })
    expect(match(definition, event)).toBe(true)
    expect(match(definition, {...event, shift: false})).toBe(false)
  })

  it('still parses character shortcuts and passes definitions through unchanged', () => {
    expect(toHotKeyDef('C-x')).toEqual({
      char: 'x',
      ctrl: true,
      alt: false,
      gui: false,
      shift: false,
    })
    const definition = {char: 'escape', ctrl: true}
    expect(toHotKeyDef(definition)).toBe(definition)
  })
})

describe('styleTextForHotKey', () => {
  it.each([
    ['escape', '␛'],
    ['esc', '␛'],
    ['enter', '⤦'],
    ['return', '⤦'],
    ['up', '↑'],
    ['tab', '⇥'],
    ['backspace', '⌫'],
  ])('still displays %s as %s', (input, symbol) => {
    expect(styleTextForHotKey('', input)).toBe(underline(symbol))
    expect(styleTextForHotKey('Action', `C-${input}`)).toBe(
      `Action ${underline(`⌃${symbol}`)}`,
    )
  })
})
