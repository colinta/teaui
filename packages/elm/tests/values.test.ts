import {describe, expect, it} from 'vitest'
import {
  AlignmentCoordinate,
  AlignmentPoint,
  Point,
  Size,
  Style,
} from '@teaui/core'
import {
  createValueContext,
  decodeProps,
  sanitizeText,
  spansToText,
  toJSONSafe,
} from '../lib/values.js'

describe('values', () => {
  describe('decodeProps', () => {
    const decode = (props: Record<string, unknown>) =>
      decodeProps(props, createValueContext())

    it('passes plain JSON through', () => {
      expect(
        decode({title: 'Go', width: 8, isEnabled: false, items: [1, 'two']}),
      ).toEqual({title: 'Go', width: 8, isEnabled: false, items: [1, 'two']})
    })

    it('builds Styles', () => {
      const {style} = decode({
        style: {$teaui: 'style', bold: true, foreground: 'red', link: 'x'},
      })
      expect(style).toBeInstanceOf(Style)
      expect(style).toMatchObject({bold: true, foreground: 'red', link: 'x'})
    })

    it('builds Dates, Points, and Sizes', () => {
      const {date, point, size} = decode({
        date: {$teaui: 'date', ms: 86400000},
        point: {$teaui: 'xy', x: 1, y: 2},
        size: {$teaui: 'size', width: 3, height: 4},
      })
      expect(date).toEqual(new Date(86400000))
      expect(point).toEqual(new Point(1, 2))
      expect(size).toEqual(new Size(3, 4))
    })

    it('shares alignment points by name', () => {
      const context = createValueContext()
      const {point} = decodeProps(
        {point: {$teaui: 'alignment', name: 'cards'}},
        context,
      )
      const {right} = decodeProps(
        {right: {$teaui: 'coordinate', name: 'cards', axis: 'x', offset: -1}},
        context,
      )
      expect(point).toBeInstanceOf(AlignmentPoint)
      expect(right).toBeInstanceOf(AlignmentCoordinate)
      expect((right as AlignmentCoordinate).point).toBe(point)
      expect((right as AlignmentCoordinate).offset).toBe(-1)
    })

    it('decodes tagged values inside arrays and objects', () => {
      const {choices} = decode({
        choices: [['a', {when: {$teaui: 'date', ms: 0}}]],
      })
      expect(choices).toEqual([['a', {when: new Date(0)}]])
    })

    it('rejects unknown tags', () => {
      expect(() => decode({x: {$teaui: 'nope'}})).toThrow(/nope/)
    })

    it('sanitizes strings', () => {
      expect(decode({text: 'a\x1b[2Jb\x07c\td\ne'})).toEqual({
        text: 'a[2Jbc\td\ne',
      })
    })
  })

  describe('sanitizeText', () => {
    it('keeps tabs, newlines, and printable text', () => {
      expect(sanitizeText('tab\there\nnext 🌱')).toBe('tab\there\nnext 🌱')
    })

    it('removes C0 controls, DEL, and CSI', () => {
      expect(sanitizeText('\x00a\x1bb\x7fc\x9bd\re')).toBe('abcde')
    })
  })

  describe('spansToText', () => {
    it('wraps styled spans in SGR codes, and restores the style', () => {
      const text = spansToText([
        {text: 'a'},
        {text: 'b', style: {bold: true}},
        {text: 'c'},
      ])
      expect(text).toBe(`a${new Style({bold: true}).toSGR(Style.NONE, 'b')}c`)
    })

    it('sanitizes span text', () => {
      expect(spansToText([{text: 'x\x1b[31m'}])).toBe('x[31m')
    })
  })

  describe('toJSONSafe', () => {
    it('converts Dates, Sets, Maps, Points, and Sizes', () => {
      expect(
        toJSONSafe({
          date: new Date(5),
          set: new Set([1, 2]),
          map: new Map([['k', 'v']]),
          point: new Point(1, 2),
          size: new Size(3, 4),
        }),
      ).toEqual({
        date: 5,
        set: [1, 2],
        map: {k: 'v'},
        point: {x: 1, y: 2},
        size: {width: 3, height: 4},
      })
    })

    it('drops functions and class instances', () => {
      class System {
        screen = {big: true}
      }
      expect(toJSONSafe([() => 1, new System(), undefined, NaN])).toEqual([
        null,
        null,
        null,
        null,
      ])
      expect(toJSONSafe({onClick: () => 1, name: 'x'})).toEqual({name: 'x'})
    })

    it('breaks cycles, but keeps shared values', () => {
      const shared = {n: 1}
      const cyclic: Record<string, unknown> = {a: shared, b: shared}
      cyclic.self = cyclic
      expect(toJSONSafe(cyclic)).toEqual({a: {n: 1}, b: {n: 1}, self: null})
    })
  })
})
