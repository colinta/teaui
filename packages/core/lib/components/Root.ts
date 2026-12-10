import {type Props as ContainerProps, Container} from '../Container.js'
import {Size} from '../geometry.js'
import {
  isNaturalHeightDisplay,
  type ScreenDisplay,
  type ScreenRoot,
} from '../types.js'

export interface RootProps extends ContainerProps {
  /**
   * Ask for all of the space the root is given, or only what its children
   * need. By default this follows the display it is the root of: it fills a
   * fullscreen (or fixed-height) display, and fits an inline display with
   * `height: 'natural'`, which is then as tall as the content.
   */
  fill?: boolean
}

export class Root extends Container implements ScreenRoot {
  #fill: boolean | undefined
  #display: ScreenDisplay | undefined

  constructor({fill, ...props}: RootProps = {}) {
    super(props)
    this.#fill = fill
  }

  update({fill, ...props}: RootProps) {
    this.#fill = fill
    super.update(props)
  }

  /** The `fill` prop; `undefined` follows the display. */
  get fill(): boolean | undefined {
    return this.#fill
  }

  set fill(value: boolean | undefined) {
    if (value === this.#fill) {
      return
    }
    this.#fill = value
    this.invalidateSize()
  }

  screenDisplayWillStart(display: ScreenDisplay) {
    this.#display = display
    this.invalidateSize()
  }

  get #fills(): boolean {
    return (
      this.#fill ?? !(this.#display && isNaturalHeightDisplay(this.#display))
    )
  }

  naturalSize(available: Size): Size {
    // even when the root fills the screen, child views need a chance to
    // "resize" according to the available frame
    const content = super.naturalSize(available)
    return this.#fills ? available : content
  }
}
