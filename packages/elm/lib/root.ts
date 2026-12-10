import {Root, Size, type Viewport} from '@teaui/core'

/**
 * The root the Elm tree is mounted in. Reports size changes, which `run()`
 * sends to Elm's `TeaUI.onResize` subscription.
 */
export class ElmRoot extends Root {
  #size: Size
  #onResize: (size: {width: number; height: number}) => void

  constructor(
    size: {width: number; height: number},
    onResize: (size: {width: number; height: number}) => void,
  ) {
    super()
    this.#size = new Size(size.width, size.height)
    this.#onResize = onResize
  }

  render(viewport: Viewport) {
    const size = viewport.contentSize
    if (
      !viewport.isProbe &&
      !size.isEmpty &&
      (size.width !== this.#size.width || size.height !== this.#size.height)
    ) {
      this.#size = size
      const {width, height} = size
      queueMicrotask(() => this.#onResize({width, height}))
    }
    super.render(viewport)
  }
}
