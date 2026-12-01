import * as unicode from '@teaui/term'

import type {Terminal} from './terminal.js'
import {RESET, BG_DRAW} from './ansi.js'
import {Style} from './Style.js'
import {Rect, Point, Size} from './geometry.js'
import {Screen} from './Screen.js'
import {View} from './View.js'
import type {Modal} from './components/Modal.js'
import type {
  HotKeyDef,
  KeyEvent,
  MouseDestination,
  MouseEventListenerName,
} from './events/index.js'
import {define} from './util.js'
import type {AlignmentContext} from './alignment.js'

interface WriteOptions {
  inheritBackground?: boolean
}

interface RestyleOptions {
  merge?: boolean
}

/**
 * Defines a region (contentSize) in which to draw, and a subset (visibleRect) that
 * is on-screen. Anything not in the visibleRect is considered invisible (and any
 * drawing outside the rect will be clipped)
 */
export class Viewport {
  #terminal: Terminal
  #currentRender: View | null = null
  #contentSize: Size
  #availableRect: Rect
  #visibleRect: Rect
  #offset: Point
  // absolute offset that child locations are measured from, see `location`
  #locationOrigin: Point
  #screen: Screen
  #style: Style
  // layout viewports don't draw or register events, see `Viewport.layout`
  #isLayout = false
  // probe viewports are layout viewports that also leave the views' committed
  // geometry alone, see `Viewport.isProbe`
  #isProbe = false
  // see withFocusDisabled
  #isFocusDisabled = false
  #alignmentContext: AlignmentContext | undefined
  /**
   * For modals, this is the Rect of the view that presented the modal, in absolute
   * coordinates
   */
  parentRect: Rect

  constructor(screen: Screen, terminal: Terminal, contentSize: Size) {
    const rect = new Rect(Point.zero, contentSize)
    this.#terminal = terminal
    this.#screen = screen
    this.#contentSize = contentSize
    this.#availableRect = rect
    this.parentRect = rect
    this.#visibleRect = rect
    this.#offset = Point.zero
    this.#locationOrigin = Point.zero
    this.#style = Style.NONE

    // control visibility of props for inspect(viewport)
    define(this, 'contentSize', {enumerable: true})
    define(this, 'contentRect', {enumerable: true})
    define(this, 'visibleRect', {enumerable: true})
  }

  /**
   * A viewport that lays out views without drawing anything or registering
   * focus/hotkeys/mouse events. Used to calculate view locations and sizes
   * outside of the render loop (see `Scrollable.scrollTo`).
   */
  static layout(screen: Screen, contentSize: Size): Viewport {
    const viewport = new Viewport(screen, NULL_TERMINAL, contentSize)
    viewport.#isLayout = true
    return viewport
  }

  /**
   * Probe viewports are used to measure a layout before it is drawn (see
   * `AlignmentScope`). Nothing is drawn, no events are registered, and views
   * don't record their location or size. The same views are rendered again,
   * "for real", immediately afterwards.
   *
   * Views that have side effects in `render()` (callbacks, mutating external
   * state) should skip them when `isProbe` is true. `Geometry`'s `onLayout` is
   * an example.
   */
  get isProbe(): boolean {
    return this.#isProbe
  }

  /**
   * Renders `draw` into a probe viewport (see `isProbe`), which has the same
   * origin, clipping, and style as this viewport.
   *
   * @internal Used by `AlignmentScope`.
   */
  _probe(draw: (viewport: Viewport) => void): void {
    const probe = new Viewport(this.#screen, NULL_TERMINAL, this.#contentSize)
    probe.#isLayout = true
    probe.#isProbe = true
    probe.#currentRender = this.#currentRender
    probe.#availableRect = this.#availableRect
    probe.#visibleRect = this.#visibleRect
    probe.#offset = this.#offset
    probe.#locationOrigin = this.#locationOrigin
    probe.#style = this.#style
    probe.#alignmentContext = this.#alignmentContext
    probe.#isFocusDisabled = this.#isFocusDisabled
    probe.parentRect = this.parentRect
    draw(probe)
  }

  /**
   * The alignment context that `Alignment` views publish their location to.
   *
   * @internal
   */
  get _alignmentContext(): AlignmentContext | undefined {
    return this.#alignmentContext
  }

  /**
   * @internal Used by `AlignmentScope`.
   */
  _withAlignmentContext(
    context: AlignmentContext | undefined,
    draw: (viewport: Viewport) => void,
  ): void {
    const prev = this.#alignmentContext
    this.#alignmentContext = context
    try {
      draw(this)
    } finally {
      this.#alignmentContext = prev
    }
  }

  /**
   * during render, `contentSize` is what you should use for laying out your
   * rectangles. in most cases this is synonymous with "visible" area, but not
   * always.
   */
  get contentSize() {
    return this.#contentSize
  }

  /**
   * In most cases, `availableRect` is synonymous with `contentRect`, but in some
   * rare cases (e.g. drawing on top of box borders) the `availableRect` is larger.
   * The available Rect will always be positioned outside or overlapping the
   * `contentRect`, i.e.
   *     availableRect.origin.x <= 0
   *     availableRect.origin.y <= 0
   *     availableRect.size.width >= contentRect.size.width
   *     availableRect.size.height >= contentRect.size.height
   */
  get availableRect() {
    return this.#availableRect
  }

  /*
   * `visibleRect` can be used to optimize drawing. `visibleRect.origin`
   * represents the first visible point, taking clipping into account.
   */
  get visibleRect(): Rect {
    return this.#visibleRect
  }

  /*
   * `contentRect` is a convenience property, useful for creating clipped inner
   * regions. origin is always [0, 0] and size is contentSize.
   */
  get contentRect(): Rect {
    return new Rect(Point.zero, this.#contentSize)
  }

  get isEmpty(): boolean {
    return this.#contentSize.isEmpty
  }

  /**
   * Where this viewport is, relative to the parent view's layout. `View`
   * records this on every render (see `View.origin`).
   */
  get location(): Point {
    return new Point(
      this.#offset.x - this.#locationOrigin.x,
      this.#offset.y - this.#locationOrigin.y,
    )
  }

  /**
   * Measure child locations from the current origin. Scrolling containers call
   * this after offsetting their content, so that child locations are in
   * content coordinates and don't change when scrolling.
   *
   * Must be called inside a `clipped()` callback — the enclosing `clipped` will
   * restore the previous state.
   */
  resetLocationOrigin() {
    this.#locationOrigin = this.#offset
  }

  /**
   * The absolute (screen) location of this viewport's origin. `View` records this
   * on every render, so that external mouse listeners can be given positions
   * relative to the view's content.
   */
  get absoluteOrigin(): Point {
    return this.#offset
  }

  /**
   * Request that a modal be presented above the current view tree.
   * The modal receives `presentedRect` (this view's absolute rect) and
   * `windowSize` (the full screen size) before rendering.
   *
   * @return boolean Whether the modal creation was successful
   */
  requestModal(modal: Modal): boolean {
    if (!this.#currentRender || this.#isLayout) {
      return false
    }

    return this.#screen.requestModal(
      modal,
      new Rect(this.#offset, this.#contentSize),
    )
  }

  registerHotKey(key: HotKeyDef) {
    if (!this.#currentRender || this.#isLayout) {
      return
    }

    this.#screen.registerHotKey(this.#currentRender, key)
  }

  /**
   * Registers the current view as a fallback keyboard listener. Key events that
   * aren't consumed by hotkeys or a focused view are sent to the innermost
   * (last registered) keyboard listener.
   */
  registerKeyboard() {
    if (!this.#currentRender || this.#isLayout) {
      return
    }

    this.#screen.registerKeyboard(this.#currentRender)
  }

  /**
   * Whether views drawn in this viewport can take keyboard focus, see
   * `withFocusDisabled`.
   */
  get isFocusDisabled(): boolean {
    return this.#isFocusDisabled
  }

  /**
   * Draws with focus disabled: views drawn inside `draw` (and their children)
   * can't take keyboard focus. `registerFocus()` returns false, they're not
   * added to the focus ring (tab skips them), and a view that had focus loses
   * it - the focus isn't moved to another view. Hotkeys and mouse events still
   * work. `Window` draws its contents this way when it isn't the active window.
   *
   *     viewport.withFocusDisabled(inside => child.render(inside))
   */
  withFocusDisabled(draw: (viewport: Viewport) => void): void {
    const prev = this.#isFocusDisabled
    this.#isFocusDisabled = true
    try {
      draw(this)
    } finally {
      this.#isFocusDisabled = prev
    }
  }

  /**
   * @return boolean Whether the current render target is the focus view
   */
  registerFocus(opts?: {isDefault?: boolean}): boolean {
    if (!this.#currentRender) {
      return false
    }

    if (this.#isFocusDisabled) {
      if (!this.#isLayout) {
        this.#screen.registerDisabledFocus(this.#currentRender)
      }
      return false
    }

    if (this.#isLayout) {
      return this.#screen.currentFocusView === this.#currentRender
    }

    // Empty viewports (offscreen, collapsed, inactive tab) don't join the focus
    // ring, unless the view already has focus.
    if (this.isEmpty && this.#screen.currentFocusView !== this.#currentRender) {
      return false
    }

    return this.#screen.registerFocus(
      this.#currentRender,
      opts?.isDefault ?? true,
    )
  }

  /**
   * @see MouseManager.registerMouse
   */
  registerMouse(
    eventNames: MouseEventListenerName | MouseEventListenerName[],
    rect?: Rect,
  ) {
    this._registerMouse(eventNames, undefined, rect)
  }

  /**
   * Registers a mouse destination for the current render target. Without a
   * `destination`, the view's own `receiveMouse` is the destination.
   *
   * @internal Used by `View` to register external mouse listeners.
   */
  _registerMouse(
    eventNames: MouseEventListenerName | MouseEventListenerName[],
    destination?: MouseDestination,
    rect?: Rect,
  ) {
    if (!this.#currentRender || this.#currentRender.screen !== this.#screen) {
      return
    }

    if (this.#isLayout) {
      return
    }

    if (rect) {
      rect = this.#visibleRect.intersection(rect)
    } else {
      rect = this.#visibleRect
    }
    const maxX = rect.maxX()
    const maxY = rect.maxY()
    const events = typeof eventNames === 'string' ? [eventNames] : eventNames
    for (let y = rect.minY(); y < maxY; ++y) {
      for (let x = rect.minX(); x < maxX; ++x) {
        this.#screen.registerMouse(
          this.#currentRender,
          this.#offset,
          new Point(x, y),
          events,
          destination,
        )
      }
    }
  }

  /**
   * Makes the current render target focusable *without* enabling its native
   * focus behavior (`receiveKey`, `didFocus`, `didBlur`).
   *
   * @internal Used by `View` to register external focus listeners.
   */
  _registerFocus(isDefault: boolean) {
    if (!this.#currentRender || this.#isLayout) {
      return
    }

    if (this.#isFocusDisabled) {
      this.#screen.registerDisabledFocus(this.#currentRender)
      return
    }

    this.#screen.registerFocus(this.#currentRender, isDefault, false)
  }

  /**
   * Registers an external observer for key events: hotkeys (`HotKeyDef`) or
   * every key event (`'all'`). Observers never consume the event.
   *
   * @internal Used by `View` to register external keyboard listeners.
   */
  _registerKeyTap(spec: HotKeyDef | 'all', deliver: (event: KeyEvent) => void) {
    if (!this.#currentRender || this.#isLayout) {
      return
    }

    this.#screen.registerKeyTap(this.#currentRender, spec, deliver)
  }

  registerTick() {
    if (!this.#currentRender || this.#isLayout) {
      return
    }

    this.#screen.registerTick(this.#currentRender)
  }

  /**
   * Clears out, and optionally "paints" default foreground/background colors. If no
   * region is provided, the entire visibleRect is painted.
   */
  paint(defaultStyle: Style, region?: Point | Rect) {
    if (region instanceof Point) {
      this.write(BG_DRAW, region, defaultStyle)
    } else {
      region ??= this.visibleRect
      const minX = Math.max(region.minX(), this.#visibleRect.minX())
      const maxX = Math.min(region.maxX(), this.#visibleRect.maxX())
      const minY = Math.max(region.minY(), this.#visibleRect.minY())
      const maxY = Math.min(region.maxY(), this.#visibleRect.maxY())
      this.#terminal.paintRect(
        defaultStyle,
        minX + this.#offset.x,
        minY + this.#offset.y,
        maxX + this.#offset.x,
        maxY + this.#offset.y,
      )
      if (this.#currentRender?.screen === this.#screen && !this.#isLayout) {
        for (let y = minY; y < maxY; ++y) {
          for (let x = minX; x < maxX; ++x) {
            this.#screen.checkMouse(
              this.#currentRender,
              this.#offset.x + x,
              this.#offset.y + y,
            )
          }
        }
      }
    }
  }

  /**
   * Restyles existing cells without changing their text content. By default,
   * the style is replaced; pass `merge` to preserve unspecified attributes.
   * Useful for dimming background content (e.g. modal overlays).
   * If no region is provided, the entire visibleRect is restyled.
   */
  restyle(style: Style, region?: Rect, {merge = false}: RestyleOptions = {}) {
    region ??= this.visibleRect
    const minX = Math.max(region.minX(), this.#visibleRect.minX())
    const maxX = Math.min(region.maxX(), this.#visibleRect.maxX())
    const minY = Math.max(region.minY(), this.#visibleRect.minY())
    const maxY = Math.min(region.maxY(), this.#visibleRect.maxY())
    for (let y = minY; y < maxY; y++) {
      for (let x = minX; x < maxX; x++) {
        this.#terminal.restyleChar(
          x + this.#offset.x,
          y + this.#offset.y,
          style,
          merge,
        )
      }
    }
  }

  /** Writes one known-width printable cell without parsing the input. */
  writeCell(
    input: string,
    x: number,
    y: number,
    style?: Style,
    width: 1 | 2 = 1,
  ) {
    if (
      x < this.#visibleRect.minX() ||
      x + width > this.#visibleRect.maxX() ||
      y < this.#visibleRect.minY() ||
      y >= this.#visibleRect.maxY()
    ) {
      return
    }

    this.#terminal.writeChar(
      input,
      this.#offset.x + x,
      this.#offset.y + y,
      style ?? this.#style,
      width,
    )
    if (
      // if the currentRender wasn't added as a child to the screen's tree,
      // we shouldn't perform this check
      this.#currentRender?.screen === this.#screen &&
      !this.#isLayout
    ) {
      for (let cell = 0; cell < width; ++cell) {
        this.#screen.checkMouse(
          this.#currentRender,
          this.#offset.x + x + cell,
          this.#offset.y + y,
        )
      }
    }
  }

  /**
   * Does not support newlines (no default wrapping behavior),
   * always prints left-to-right.
   */
  write(
    input: string,
    to: Point,
    style?: Style,
    {inheritBackground = false}: WriteOptions = {},
  ) {
    const minX = this.#visibleRect.minX(),
      maxX = this.#visibleRect.maxX(),
      minY = this.#visibleRect.minY(),
      maxY = this.#visibleRect.maxY()
    if (to.x >= maxX || to.y < minY || to.y >= maxY) {
      return
    }

    style ??= this.#style
    if (ASCII_PRINTABLE.test(input)) {
      const start = Math.max(0, Math.ceil(minX - to.x))
      const end = Math.min(input.length, Math.ceil(maxX - to.x))
      for (let index = start; index < end; index++) {
        const x = to.x + index
        this.#terminal.writeChar(
          input.charAt(index),
          this.#offset.x + x,
          this.#offset.y + to.y,
          style,
          1,
          inheritBackground,
        )
        if (
          // if the currentRender wasn't added as a child to the screen's tree,
          // we shouldn't perform this check
          this.#currentRender?.screen === this.#screen &&
          !this.#isLayout
        ) {
          this.#screen.checkMouse(
            this.#currentRender,
            this.#offset.x + x,
            this.#offset.y + to.y,
          )
        }
      }
      return
    }

    const startingStyle = style
    let x = to.x,
      y = to.y
    for (const char of unicode.printableChars(input)) {
      if (char === '\n') {
        break
      }

      if (x >= maxX) {
        break
      }

      const width = unicode.charWidth(char)
      if (width === 0) {
        style =
          char === RESET
            ? startingStyle.merge({
                link: style.link,
                linkParams: style.linkParams,
              })
            : style.merge(Style.fromSGR(char, startingStyle))
      } else if (x >= minX && x + width - 1 < maxX) {
        this.#terminal.writeChar(
          char,
          this.#offset.x + x,
          this.#offset.y + y,
          style,
          undefined,
          inheritBackground,
        )

        if (
          // if the currentRender wasn't added as a child to the screen's tree,
          // we shouldn't perform this check
          this.#currentRender?.screen === this.#screen &&
          !this.#isLayout
        ) {
          for (let cell = 0; cell < width; ++cell) {
            this.#screen.checkMouse(
              this.#currentRender,
              this.#offset.x + x + cell,
              this.#offset.y + y,
            )
          }
        }
      }

      x += width
    }
  }

  /**
   * Forwards 'meta' ANSI sequences (see ITerm) to the terminal
   */
  writeMeta(str: string) {
    this.#terminal.writeMeta(str)
  }

  /**
   * Assigns a drawing style and starts drawing using it.
   */
  usingPen(style: Style | undefined, draw: (pen: Pen) => void): void
  /**
   * Starts a drawing session, inheriting the current style as the default.
   * The drawing callback receives the 'pen', and can use
   * 'pen.replacePen(style)' to update the current style.
   */
  usingPen(draw: (pen: Pen) => void): void
  usingPen(
    ...args: [Style | undefined, (pen: Pen) => void] | [(pen: Pen) => void]
  ) {
    const prevStyle = this.#style
    const pen = new Pen(prevStyle, (style?: Style) => {
      this.#style = style ?? prevStyle
    })

    if (args.length === 2) {
      // usingPen(style: Style | undefined, draw: (pen: Pen) => void): void
      if (args[0] && args[0] !== Style.NONE) {
        pen.replacePen(args[0])
      }
      args[1](pen)
    } else {
      // usingPen(draw: (pen: Pen) => void): void
      args[0](pen)
    }

    this.#style = prevStyle
  }

  _render(view: View, clip: Rect, draw: (viewport: Viewport) => void): void {
    const prevRender = this.#currentRender
    const prevLocationOrigin = this.#locationOrigin
    this.#currentRender = view
    // children of `view` are located relative to its origin
    this.#locationOrigin = this.#offset
    try {
      this.clipped(clip, draw)
    } finally {
      this.#currentRender = prevRender
      this.#locationOrigin = prevLocationOrigin
    }
  }

  clipped(clip: Rect, draw: (viewport: Viewport) => void): void
  clipped(clip: Rect, style: Style, draw: (viewport: Viewport) => void): void
  clipped(
    ...args:
      | [Rect, (viewport: Viewport) => void]
      | [Rect, Style, (viewport: Viewport) => void]
  ) {
    let clip: Rect
    let style: Style
    let draw: (viewport: Viewport) => void
    if (args.length === 3) {
      ;[clip, style, draw] = args
    } else {
      ;[clip, draw] = args
      style = this.#style
    }

    const prevContentSize = this.#contentSize
    const prevAvailableRect = this.#availableRect
    const prevVisibleRect = this.#visibleRect
    const prevOffset = this.#offset
    const prevLocationOrigin = this.#locationOrigin
    const prevStyle = this.#style

    // A view's inner render often has the exact same geometry as the clip its
    // parent just supplied. Avoid allocating a second set of identical objects.
    // inset() can leave visibility outside the content: that still needs clipping.
    const unchanged =
      clip.origin.x === 0 &&
      clip.origin.y === 0 &&
      clip.size.isEqual(this.#contentSize) &&
      this.#visibleRect.minX() >= 0 &&
      this.#visibleRect.minY() >= 0 &&
      (this.#visibleRect.size.width === 0 ||
        this.#visibleRect.maxX() <= clip.size.width) &&
      (this.#visibleRect.size.height === 0 ||
        this.#visibleRect.maxY() <= clip.size.height)

    if (!unchanged) {
      const offsetX = this.#offset.x + clip.origin.x
      const offsetY = this.#offset.y + clip.origin.y
      const contentWidth = Math.max(0, clip.size.width)
      const contentHeight = Math.max(0, clip.size.height)

      // visibleRect.origin doesn't go negative - Math.max(0) prevents that.
      // The subtraction of clip.origin.x only has an effect when the clipped
      // origin is *negative*. In that case, the effect is that (0, 0) is outside the
      // visible space, and so visibleRect.origin represents the first visiblePoint
      // (in local coordinates). Basically - trust this math, it looks wrong, but I
      // double checked it.
      const visibleMinX = Math.max(
        0,
        this.#visibleRect.origin.x - clip.origin.x,
      )
      const visibleMinY = Math.max(
        0,
        this.#visibleRect.origin.y - clip.origin.y,
      )
      const visibleMaxX = Math.min(
        clip.size.width,
        this.#visibleRect.origin.x +
          this.#visibleRect.size.width -
          clip.origin.x,
      )
      const visibleMaxY = Math.min(
        clip.size.height,
        this.#visibleRect.origin.y +
          this.#visibleRect.size.height -
          clip.origin.y,
      )

      const contentSize = new Size(contentWidth, contentHeight)
      const availableRect = new Rect(
        new Point(
          this.#availableRect.origin.x - clip.origin.x,
          this.#availableRect.origin.y - clip.origin.y,
        ),
        this.#availableRect.size,
      )
      const visibleRect = new Rect(
        new Point(visibleMinX, visibleMinY),
        new Size(visibleMaxX - visibleMinX, visibleMaxY - visibleMinY),
      )
      const offset = new Point(offsetX, offsetY)

      this.#contentSize = contentSize
      this.#availableRect = availableRect
      this.#visibleRect = visibleRect
      this.#offset = offset
    }
    this.#style = style

    try {
      draw(this)
    } finally {
      // Even an identity clip is a scope: draw can change the location origin,
      // style, or throw from a nested clip/inset. Restore every field on exit.
      this.#contentSize = prevContentSize
      this.#availableRect = prevAvailableRect
      this.#visibleRect = prevVisibleRect
      this.#offset = prevOffset
      this.#locationOrigin = prevLocationOrigin
      this.#style = prevStyle
    }
  }

  /**
   * Shifts the viewport origin inward (to `rect.origin`) and sets contentSize to
   * `rect.size`, without changing the clip boundary. This makes `availableRect`
   * extend beyond `contentRect` so children can draw "on top of" the surrounding
   * area (e.g. box borders).
   *
   * Must be called inside a `clipped()` callback — the enclosing `clipped` will
   * restore the previous state.
   *
   *     viewport.clipped(outerRect, inside => {
   *       inside.inset(innerRect)
   *       super.render(inside)
   *     })
   */
  inset(rect: Rect, draw: (viewport: Viewport) => void): void {
    const prevAvailableRect = this.#availableRect
    const prevContentSize = this.#contentSize
    const prevOffset = this.#offset
    const prevVisibleRect = this.#visibleRect

    // The enclosing clip area, expressed in the inset coordinate system
    this.#availableRect = new Rect(
      new Point(-rect.origin.x, -rect.origin.y),
      this.#contentSize,
    )

    this.#contentSize = rect.size

    // Shift the offset so writes at (0,0) map to the inset origin
    this.#offset = new Point(
      this.#offset.x + rect.origin.x,
      this.#offset.y + rect.origin.y,
    )

    // Adjust visibleRect to the new coordinate system
    this.#visibleRect = new Rect(
      new Point(
        this.#visibleRect.origin.x - rect.origin.x,
        this.#visibleRect.origin.y - rect.origin.y,
      ),
      this.#visibleRect.size,
    )

    draw(this)

    this.#availableRect = prevAvailableRect
    this.#contentSize = prevContentSize
    this.#offset = prevOffset
    this.#visibleRect = prevVisibleRect
  }
}

const ASCII_PRINTABLE = /^[\x20-\x7e]*$/

class Pen {
  #setter: (style?: Style) => void
  #initial: Style
  #stack: Style[]

  constructor(initialStyle: Style, setter: (style?: Style) => void) {
    this.#setter = setter
    this.#initial = initialStyle
    this.#stack = []
  }

  get style(): Style {
    return this.#stack[0] ?? this.#initial
  }

  /**
   * Used in Text drawing components - the component usually defines a starting
   * style (`viewport.usingPen(style, pen => {})`), and as it prints characters
   * (`char of unicode.printableChars(line)`) it will detect 0-width SGR codes
   * (`unicode.charWidth(char) === 0`). These codes can be used to create a `Style`
   * object (`Style.fromSGR(char)`).
   *
   * SGR codes do support turn-on/turn-off, but this doesn't work well when, say, the
   * default style already has certain features turned on. For instance, if the
   * string specifies one region to be bold, but the entire Text component is meant
   * to be bold, the behaviour of "turn-off-bold" is actually incorrect here.
   *
   * This is why the `fromSGR` method accepts the default style - it can be compared
   * with the SGR state to determine what to do.
   */
  mergePen(style: Style) {
    const current = this.#stack[0] ?? this.#initial
    style = current.merge(style)
    this.replacePen(style)
  }

  /**
   * replacePen is better when you need to control the drawing style, but you will
   * assign the entire desired style.
   */
  replacePen(style: Style) {
    this.#stack[0] = style
    this.#setter(style)
  }
}

const NULL_TERMINAL: Terminal = {
  writeChar() {},
  restyleChar() {},
  writeMeta() {},
  paintRect() {},
}
