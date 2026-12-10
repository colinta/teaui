import {describe, expect, it} from 'vitest'
import {Root} from '../../lib/components/Root.js'
import {Stack} from '../../lib/components/Stack.js'
import {Text} from '../../lib/components/Text.js'
import {Size} from '../../lib/geometry.js'

function twoLines() {
  return Stack.down([new Text({text: 'one'}), new Text({text: 'two'})])
}

describe('Root', () => {
  it('asks for all of the space it is given', () => {
    const root = new Root({child: twoLines()})
    expect(root.naturalSize(new Size(80, 24))).toEqual(new Size(80, 24))
  })

  it("asks for its children's size when it does not fill", () => {
    const root = new Root({child: twoLines(), fill: false})
    expect(root.naturalSize(new Size(80, 24))).toEqual(new Size(3, 2))
  })

  it('fills again when update() leaves fill out', () => {
    const root = new Root({child: twoLines(), fill: false})
    root.update({})
    expect(root.naturalSize(new Size(80, 24))).toEqual(new Size(80, 24))
  })
})
