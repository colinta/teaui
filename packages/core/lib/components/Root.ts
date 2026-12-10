import {type Props as ContainerProps, Container} from '../Container.js'
import {Size} from '../geometry.js'

export interface RootProps extends ContainerProps {
  /**
   * Ask for all of the space the root is given (the default), or only what
   * its children need. An inline display with `height: 'natural'` turns this
   * off, so that the region fits the content.
   */
  fill?: boolean
}

export class Root extends Container {
  #fill: boolean

  constructor({fill, ...props}: RootProps = {}) {
    super(props)
    this.#fill = fill ?? DEFAULT_FILL
  }

  update({fill, ...props}: RootProps) {
    this.#fill = fill ?? DEFAULT_FILL
    super.update(props)
  }

  get fill() {
    return this.#fill
  }

  set fill(value: boolean) {
    if (value === this.#fill) {
      return
    }
    this.#fill = value
    this.invalidateSize()
  }

  naturalSize(available: Size): Size {
    // even when the root fills the screen, child views need a chance to
    // "resize" according to the available frame
    const content = super.naturalSize(available)
    return this.#fill ? available : content
  }
}

const DEFAULT_FILL = true
