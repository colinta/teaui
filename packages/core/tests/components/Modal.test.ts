import {describe, expect, it, vi} from 'vitest'
import {Container} from '../../lib/Container.js'
import {Point, Rect} from '../../lib/geometry.js'
import {Style} from '../../lib/Style.js'
import {testRender} from '../../lib/TestScreen.js'
import type {Viewport} from '../../lib/Viewport.js'
import {Box} from '../../lib/components/Box.js'
import {Button} from '../../lib/components/Button.js'
import {Modal} from '../../lib/components/Modal.js'
import {Stack} from '../../lib/components/Stack.js'
import {Text} from '../../lib/components/Text.js'

class ModalHost extends Container {
  showModal = true

  constructor(readonly modal: Modal) {
    super()
  }

  render(viewport: Viewport) {
    if (this.showModal) {
      viewport.requestModal(this.modal)
    }
  }
}

function click(t: ReturnType<typeof testRender>, x: number, y: number) {
  t.sendMouse('mouse.button.down', {x, y})
  t.sendMouse('mouse.button.up', {x, y})
}

describe('Modal', () => {
  it('dismisses on backdrop clicks, not text, borders, or blank dialog cells', () => {
    const onDismiss = vi.fn(() => {
      host.showModal = false
    })
    const onClick = vi.fn()
    const modal = new Modal({
      dim: true,
      onDismiss,
      child: new Box({
        x: 3,
        y: 2,
        width: 24,
        height: 8,
        padding: 1,
        child: Stack.down([
          new Text({text: 'Dialog body'}),
          new Button({title: 'Action', onClick}),
        ]),
      }),
    })
    const host = new ModalHost(modal)
    const t = testRender(host, {width: 32, height: 12})
    expect(t.terminal.textContent()).toMatchSnapshot()

    for (const [x, y] of [
      [4, 3],
      [6, 4],
      [24, 4],
      [20, 6],
      [25, 8],
    ]) {
      click(t, x, y)
      expect(onDismiss).not.toHaveBeenCalled()
      expect(t.terminal.textContent()).toContain('Dialog body')
    }

    click(t, 13, 5)
    expect(onClick).toHaveBeenCalledOnce()
    expect(onDismiss).not.toHaveBeenCalled()

    click(t, 0, 0)
    expect(onDismiss).toHaveBeenCalledOnce()
    expect(t.terminal.textContent()).not.toContain('Dialog body')
  })

  it.each([
    ['write', (v: Viewport) => v.write('X', new Point(3, 2)), [3]],
    ['writeCell', (v: Viewport) => v.writeCell('X', 3, 2), [3]],
    ['wide write', (v: Viewport) => v.write('界', new Point(3, 2)), [3, 4]],
    [
      'wide writeCell',
      (v: Viewport) => v.writeCell('界', 3, 2, undefined, 2),
      [3, 4],
    ],
    ['point paint', (v: Viewport) => v.paint(Style.NONE, new Point(3, 2)), [3]],
    [
      'rect paint',
      (v: Viewport) => v.paint(Style.NONE, new Rect([3, 2], [4, 2])),
      [3, 4, 5, 6],
    ],
  ] as const)(
    'excludes cells drawn with %s without excluding the whole child viewport',
    (_name, draw, columns) => {
      class Drawing extends Container {
        render(viewport: Viewport) {
          draw(viewport)
        }
      }
      const onDismiss = vi.fn()
      const host = new ModalHost(new Modal({onDismiss, child: new Drawing()}))
      const t = testRender(host, {width: 20, height: 6})
      for (const x of columns) {
        click(t, x, 2)
        expect(onDismiss).not.toHaveBeenCalled()
      }
      click(t, 0, 0)
      expect(onDismiss).toHaveBeenCalledOnce()
    },
  )

  it('can disable backdrop dismissal', () => {
    const onDismiss = vi.fn()
    const host = new ModalHost(new Modal({dismissOnClick: false, onDismiss}))
    const t = testRender(host, {width: 20, height: 6})
    click(t, 0, 0)
    expect(onDismiss).not.toHaveBeenCalled()
  })
})
