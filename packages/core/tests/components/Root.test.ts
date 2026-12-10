import {describe, expect, it} from 'vitest'
import {Root} from '../../lib/components/Root.js'
import {Stack} from '../../lib/components/Stack.js'
import {Text} from '../../lib/components/Text.js'
import {Size} from '../../lib/geometry.js'
import {isScreenRoot} from '../../lib/types.js'

const SCREEN = new Size(80, 24)

function twoLines() {
  return Stack.down([new Text({text: 'one'}), new Text({text: 'two'})])
}

describe('Root', () => {
  it('is a ScreenRoot', () => {
    expect(isScreenRoot(new Root())).toBe(true)
    expect(isScreenRoot(new Text())).toBe(false)
  })

  it('asks for all of the space it is given', () => {
    const root = new Root({child: twoLines()})
    expect(root.naturalSize(SCREEN)).toEqual(SCREEN)
  })

  it('fills a fullscreen display', () => {
    const root = new Root({child: twoLines()})
    root.screenDisplayWillStart({mode: 'fullscreen'})
    expect(root.naturalSize(SCREEN)).toEqual(SCREEN)
  })

  it('fills a fixed-height inline display', () => {
    const root = new Root({child: twoLines()})
    root.screenDisplayWillStart({mode: 'inline', height: 5})
    expect(root.naturalSize(SCREEN)).toEqual(SCREEN)
  })

  it("asks for its children's size in an inline display with a natural height", () => {
    const root = new Root({child: twoLines()})
    root.screenDisplayWillStart({mode: 'inline', height: 'natural'})
    expect(root.naturalSize(SCREEN)).toEqual(new Size(3, 2))
  })

  it('follows an explicit fill, whatever the display', () => {
    const fits = new Root({child: twoLines(), fill: false})
    fits.screenDisplayWillStart({mode: 'fullscreen'})
    expect(fits.naturalSize(SCREEN)).toEqual(new Size(3, 2))

    const fills = new Root({child: twoLines(), fill: true})
    fills.screenDisplayWillStart({mode: 'inline', height: 'natural'})
    expect(fills.naturalSize(SCREEN)).toEqual(SCREEN)
  })

  it('follows the display again when update() leaves fill out', () => {
    const root = new Root({child: twoLines(), fill: true})
    root.screenDisplayWillStart({mode: 'inline', height: 'natural'})
    root.update({})
    expect(root.naturalSize(SCREEN)).toEqual(new Size(3, 2))
  })
})
