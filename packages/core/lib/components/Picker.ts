import * as unicode from '@teaui/term'

import type {Viewport} from '../Viewport.js'
import {type Props as ViewProps, View} from '../View.js'
import {Point, Size} from '../geometry.js'
import {Style} from '../Style.js'
import type {System} from '../System.js'
import {
  type KeyEvent,
  type MouseEvent,
  isKeyPrintable,
  isMouseClicked,
} from '../events/index.js'
import {
  type FormField,
  type FormInput,
  formErrorSize,
  renderFormError,
  toFormArrayField,
  toFormField,
} from './Form.js'

type Choices<T> = [string, T][]

/**
 * Decides whether a choice is shown for the current filter query. The default
 * is a case-insensitive substring match on the label.
 */
export type PickerFilter<T> = (
  query: string,
  label: string,
  value: T,
) => boolean

type SubmitMultipleFn<T> = (values: T[]) => void
type SubmitOneFn<T> = (value: T) => void

interface SharedProps<T> extends ViewProps {
  choices: Choices<T>
  /**
   * Typing edits a filter query (shown above the choices) instead of jumping
   * to a matching choice. Defaults to false.
   */
  filterable?: boolean
  filter?: PickerFilter<T>
  /**
   * Moving past the first or last choice wraps to the other end. Defaults to
   * true.
   */
  wrapAround?: boolean
  /**
   * The name of this input's value in its `Form`. Multiple selections are
   * one array field.
   */
  formName?: string
  /**
   * When false, the picker is drawn dimmed and ignores input. Defaults to
   * true.
   */
  isEnabled?: boolean
}

interface SelectMultiple<T> {
  selected?: readonly T[]
  onSubmit?: SubmitMultipleFn<T>
}

interface SelectOne<T> {
  selected?: T
  onSubmit?: SubmitOneFn<T>
}

export type PickerProps<
  T,
  M extends boolean | undefined = false,
> = SharedProps<T> & (M extends true ? SelectMultiple<T> : SelectOne<T>)

type ConstructorProps<T, M extends boolean | undefined> = PickerProps<T, M> & {
  multiple?: M
}

interface Choice<T> {
  lines: string[]
  label: string
  value: T
}

interface RenderedRow {
  /** Position in the visible (filtered) choices */
  position: number
  minY: number
  maxY: number
}

/**
 * An always-visible list of choices. One cursor is moved by the keyboard
 * (up/down, type-ahead) and by the mouse. Enter or a click submits; in
 * `multiple` mode, Space or a click toggles a choice, and Enter submits the
 * selection.
 *
 * ```
 * / app                     (filterable)
 * › ◯ Apple
 *   ⦿ Apricot
 *   ◯ Pineapple
 * ```
 */
export class Picker<T, M extends boolean = false>
  extends View
  implements FormInput
{
  readonly #multiple: boolean
  #choices: Choice<T>[] = []
  #selected = new Set<number>()
  /** The last `selected` prop, so that unchanged props don't reset toggles */
  #selectedProp: T | readonly T[] | undefined
  /** Indices into #choices that pass the filter */
  #visible: number[] = []
  /** Position in #visible, or -1 when nothing is visible */
  #cursor = -1
  #cursorDirty = true
  #scrollOffset = 0
  #bodyHeight = 0
  #renderedRows: RenderedRow[] = []
  #hasScrollbar = false

  #filterable = false
  #filter: PickerFilter<T> | undefined
  #query = ''
  #typeahead = ''
  #typeaheadTime = 0
  #wrapAround = true
  #onSubmit: SubmitMultipleFn<T> | SubmitOneFn<T> | undefined

  #formName = ''
  #isEnabled = true
  #isFormValid = true
  #isFormSubmitting = false

  constructor({multiple, ...props}: ConstructorProps<T, M>) {
    super(props)
    this.#multiple = multiple ?? false
    this.#update(props as PickerProps<T, M>, true)
  }

  update(props: PickerProps<T, M>) {
    this.#update(props, false)
    super.update(props)
  }

  #update(
    {
      choices,
      selected,
      onSubmit,
      filterable,
      filter,
      wrapAround,
      formName,
      isEnabled,
    }: PickerProps<T, M>,
    isInitial: boolean,
  ) {
    this.#onSubmit = onSubmit
    this.#wrapAround = wrapAround ?? true
    this.#formName = formName ?? ''
    this.isEnabled = isEnabled ?? true

    const nextFilterable = filterable ?? false
    if (nextFilterable !== this.#filterable) {
      this.#filterable = nextFilterable
      this.#query = ''
    }
    this.#filter = filter

    if (isInitial || !sameChoices(choices, this.#choices)) {
      this.choices = choices
    }
    if (isInitial || !sameSelection(selected, this.#selectedProp)) {
      this.selected = selected as any
    }
  }

  get choices(): Choices<T> {
    return this.#choices.map(({label, value}) => [label, value])
  }

  /**
   * Sets new choices, preserving the selected values and the value under the
   * cursor.
   */
  set choices(choices: Choices<T>) {
    const selectedValues = this.#selectedValues()
    const cursorValue = this.#cursorChoice()?.value
    this.#choices = choices.map(([label, value]) => ({
      lines: label.split('\n'),
      label,
      value,
    }))
    this.#selected = new Set(indicesOf(selectedValues, this.#choices))
    this.#refreshVisible()
    this.#moveCursorToValue(cursorValue)
    this.invalidateSize()
  }

  get selected(): M extends true ? T[] : T | undefined {
    if (this.#multiple) {
      return this.#selectedValues() as any
    }
    return this.#selectedValues()[0] as any
  }

  set selected(selected: M extends true ? readonly T[] : T | undefined) {
    this.#selectedProp = selected
    let values: readonly T[]
    if (this.#multiple) {
      values = (selected as readonly T[] | undefined) ?? []
    } else {
      values = selected === undefined ? [] : [selected as T]
    }

    this.#selected = new Set(indicesOf(values, this.#choices))
    if (!this.#multiple && values.length) {
      this.#moveCursorToValue(values[0])
    }
    this.invalidateSize()
  }

  get formName() {
    return this.#formName
  }
  set formName(value: string) {
    this.#formName = value
  }

  get isEnabled() {
    return this.#isEnabled
  }
  set isEnabled(value: boolean) {
    if (value === this.#isEnabled) {
      return
    }

    this.#isEnabled = value
    this.invalidateRender()
  }

  formData(): FormField[] {
    const values = this.#selectedValues()
    if (this.#multiple) {
      return [
        toFormArrayField(
          this.#formName,
          values,
          // so that an empty selection has the type of the choices
          this.#choices.map(({value}) => value),
        ),
      ]
    }

    if (!values.length) {
      return []
    }

    return [toFormField(this.#formName, values[0])]
  }

  setIsFormValid(isValid: boolean) {
    if (isValid === this.#isFormValid) {
      return
    }

    this.#isFormValid = isValid
    this.invalidateSize()
  }

  setIsFormSubmitting(isSubmitting: boolean) {
    if (isSubmitting === this.#isFormSubmitting) {
      return
    }

    this.#isFormSubmitting = isSubmitting
    this.invalidateRender()
  }

  get #isInteractive() {
    return this.#isEnabled && !this.#isFormSubmitting
  }

  get #showMarkers() {
    return this.#multiple || this.#selected.size > 0
  }

  get #prefixWidth() {
    return CURSOR_WIDTH + (this.#showMarkers ? MARKER_WIDTH : 0)
  }

  get #queryHeight() {
    return this.#filterable ? 1 : 0
  }

  #selectedValues(): T[] {
    return [...this.#selected]
      .sort((lhs, rhs) => lhs - rhs)
      .map(index => this.#choices[index].value)
  }

  #cursorChoice(): Choice<T> | undefined {
    const index = this.#visible[this.#cursor]
    return index === undefined ? undefined : this.#choices[index]
  }

  #moveCursorToValue(value: T | undefined) {
    const position =
      value === undefined
        ? -1
        : this.#visible.findIndex(index => this.#choices[index].value === value)
    if (position !== -1) {
      this.#setCursor(position)
    }
  }

  #setCursor(position: number) {
    this.#cursor = position
    this.#cursorDirty = true
    this.invalidateRender()
  }

  /**
   * Recalculates the visible choices. The cursor stays on the same choice if
   * it is still visible, otherwise it moves to the first choice.
   */
  #refreshVisible() {
    const cursorIndex = this.#visible[this.#cursor]
    const query = this.#query
    if (this.#filterable && query) {
      const filter = this.#filter ?? defaultFilter
      this.#visible = this.#choices.flatMap(({label, value}, index) =>
        filter(query, label, value) ? [index] : [],
      )
    } else {
      this.#visible = this.#choices.map((_, index) => index)
    }

    const position =
      cursorIndex === undefined ? -1 : this.#visible.indexOf(cursorIndex)
    this.#setCursor(position !== -1 ? position : this.#visible.length ? 0 : -1)
  }

  #setQuery(query: string) {
    if (query === this.#query) {
      return
    }

    this.#query = query
    this.#scrollOffset = 0
    // the cursor goes to the first match, rather than staying put
    this.#cursor = -1
    this.#refreshVisible()
  }

  #moveCursor(delta: number) {
    const count = this.#visible.length
    if (!count) {
      return
    }

    if (this.#cursor === -1) {
      this.#setCursor(delta > 0 ? 0 : count - 1)
      return
    }

    let position = this.#cursor + delta
    if (this.#wrapAround) {
      position = (position + count) % count
    } else {
      position = Math.max(0, Math.min(count - 1, position))
    }
    this.#setCursor(position)
  }

  #toggle(position: number) {
    const index = this.#visible[position]
    if (index === undefined) {
      return
    }

    if (this.#selected.has(index)) {
      this.#selected.delete(index)
    } else {
      this.#selected.add(index)
    }
    this.invalidateRender()
  }

  #submit(position: number) {
    if (this.#multiple) {
      ;(this.#onSubmit as SubmitMultipleFn<T> | undefined)?.(
        this.#selectedValues(),
      )
      return
    }

    const index = this.#visible[position]
    if (index === undefined) {
      return
    }

    const hadMarkers = this.#showMarkers
    this.#selected = new Set([index])
    if (hadMarkers) {
      this.invalidateRender()
    } else {
      this.invalidateSize()
    }
    ;(this.#onSubmit as SubmitOneFn<T> | undefined)?.(
      this.#choices[index].value,
    )
  }

  #isTypeaheadActive() {
    return (
      this.#typeahead !== '' &&
      Date.now() - this.#typeaheadTime <= TYPEAHEAD_RESET_MS
    )
  }

  /**
   * Moves the cursor to the next choice whose label starts with the typed
   * letters. The letters are forgotten after a pause in typing.
   */
  #typeaheadKey(char: string) {
    if (!this.#isTypeaheadActive()) {
      this.#typeahead = ''
    }
    this.#typeaheadTime = Date.now()
    this.#typeahead += char.toLowerCase()

    const buffer = this.#typeahead
    // a single letter moves past the current choice, so that pressing it
    // again cycles through the choices that start with it
    let position = this.#findPrefix(buffer, buffer.length === 1 ? 1 : 0)
    if (position === -1 && isRepeatedChar(buffer)) {
      position = this.#findPrefix(buffer[0], 1)
    }

    if (position !== -1) {
      this.#setCursor(position)
    }
  }

  #findPrefix(prefix: string, startOffset: number) {
    const count = this.#visible.length
    const start = Math.max(0, this.#cursor) + startOffset
    for (let step = 0; step < count; step++) {
      const position = (start + step) % count
      const label = this.#choices[this.#visible[position]].lines
        .join(' ')
        .toLowerCase()
      if (label.startsWith(prefix)) {
        return position
      }
    }
    return -1
  }

  receiveKey(event: KeyEvent) {
    if (!this.#isInteractive) {
      return
    }

    switch (event.name) {
      case 'up':
        this.#moveCursor(-1)
        return
      case 'down':
        this.#moveCursor(1)
        return
      case 'return':
      case 'enter':
        this.#submit(this.#cursor)
        return
    }

    if (event.name === 'space' && this.#multiple) {
      this.#toggle(this.#cursor)
      return
    }

    if (this.#filterable) {
      if (event.name === 'backspace') {
        this.#setQuery(this.#query.slice(0, -1))
      } else if (event.name === 'escape') {
        this.#setQuery('')
      } else if (isTextKey(event)) {
        this.#setQuery(this.#query + event.char)
      }
      return
    }

    // a space only continues a type-ahead, e.g. "new y"
    if (
      isTextKey(event) &&
      (event.name !== 'space' || this.#isTypeaheadActive())
    ) {
      this.#typeaheadKey(event.char)
    }
  }

  receivePaste(text: string) {
    if (!this.#isInteractive || !this.#filterable) {
      return
    }

    this.#setQuery(this.#query + text.replaceAll(/\s+/g, ' '))
  }

  receiveMouse(event: MouseEvent, system: System) {
    if (!this.#isInteractive) {
      return
    }

    if (event.name === 'mouse.button.down') {
      system.requestFocus()
    }

    if (event.name === 'mouse.wheel.up') {
      this.#scrollBy(-1)
      return
    }
    if (event.name === 'mouse.wheel.down') {
      this.#scrollBy(1)
      return
    }

    const position = this.#positionAt(event.position)
    if (position === undefined) {
      return
    }

    if (event.name === 'mouse.move.enter' || event.name === 'mouse.move.in') {
      if (position !== this.#cursor) {
        // the row is already visible, don't scroll
        this.#cursor = position
        this.invalidateRender()
      }
    } else if (isMouseClicked(event)) {
      this.#cursor = position
      if (this.#multiple) {
        this.#toggle(position)
      } else {
        this.#submit(position)
      }
      this.invalidateRender()
    }
  }

  #positionAt(point: Point): number | undefined {
    if (this.#hasScrollbar && point.x >= this.contentSize.width - 1) {
      return undefined
    }

    return this.#renderedRows.find(
      ({minY, maxY}) => point.y >= minY && point.y < maxY,
    )?.position
  }

  #scrollBy(delta: number) {
    const offset = Math.max(
      0,
      Math.min(
        this.#maxScrollOffset(this.#bodyHeight),
        this.#scrollOffset + delta,
      ),
    )
    if (offset !== this.#scrollOffset) {
      this.#scrollOffset = offset
      this.invalidateRender()
    }
  }

  #rowHeight(position: number) {
    return this.#choices[this.#visible[position]].lines.length
  }

  /**
   * The first position that still fills the body when scrolled to the end.
   */
  #maxScrollOffset(bodyHeight: number) {
    let height = 0
    for (let position = this.#visible.length - 1; position >= 0; position--) {
      height += this.#rowHeight(position)
      if (height > bodyHeight) {
        return position + 1
      }
    }
    return 0
  }

  #ensureCursorVisible(bodyHeight: number) {
    if (this.#cursor < 0) {
      return
    }

    if (this.#cursor < this.#scrollOffset) {
      this.#scrollOffset = this.#cursor
      return
    }

    let height = 0
    for (
      let position = this.#scrollOffset;
      position <= this.#cursor;
      position++
    ) {
      height += this.#rowHeight(position)
    }
    while (height > bodyHeight && this.#scrollOffset < this.#cursor) {
      height -= this.#rowHeight(this.#scrollOffset)
      this.#scrollOffset += 1
    }
  }

  naturalSize(available: Size): Size {
    return formErrorSize(available, this.#isFormValid, available => {
      // sized by all the choices, so that filtering doesn't resize the picker
      let width = 0
      let height = 0
      for (const {lines} of this.#choices) {
        width = Math.max(width, unicode.stringSize(lines).width)
        height += lines.length
      }

      if (!this.#choices.length) {
        width = unicode.lineWidth(NO_CHOICES)
        height = 1
      }
      width += this.#prefixWidth

      if (this.#filterable) {
        width = Math.max(
          width,
          unicode.lineWidth(QUERY_PROMPT + QUERY_PLACEHOLDER),
        )
        height += 1
      }

      if (height > available.height) {
        width += SCROLLBAR_WIDTH
        height = available.height
      }

      return new Size(width, height)
    })
  }

  render(viewport: Viewport) {
    const hasFocus = viewport.registerFocus({isDefault: true})
    if (viewport.isEmpty) {
      return
    }

    viewport.registerMouse(['mouse.move', 'mouse.button.left', 'mouse.wheel'])

    renderFormError(viewport, this.#isFormValid, inside =>
      this.#renderPicker(inside, hasFocus && this.#isInteractive),
    )
  }

  #renderPicker(viewport: Viewport, hasFocus: boolean) {
    const {width, height} = viewport.contentSize
    const queryHeight = Math.min(height, this.#queryHeight)
    const bodyHeight = height - queryHeight
    this.#bodyHeight = bodyHeight

    if (queryHeight) {
      this.#renderQuery(viewport, hasFocus)
    }

    let totalHeight = 0
    for (let position = 0; position < this.#visible.length; position++) {
      totalHeight += this.#rowHeight(position)
    }
    this.#hasScrollbar = totalHeight > bodyHeight
    const rowWidth = width - (this.#hasScrollbar ? SCROLLBAR_WIDTH : 0)

    if (this.#cursorDirty) {
      this.#cursorDirty = false
      this.#ensureCursorVisible(bodyHeight)
    }
    this.#scrollOffset = Math.min(
      this.#scrollOffset,
      this.#maxScrollOffset(bodyHeight),
    )

    this.#renderedRows = []
    if (!this.#visible.length && bodyHeight > 0) {
      viewport.write(
        this.#choices.length ? NO_MATCHES : NO_CHOICES,
        new Point(CURSOR_WIDTH, queryHeight),
        this.#placeholderStyle(),
      )
    }

    let y = queryHeight
    let position = this.#scrollOffset
    for (; position < this.#visible.length && y < height; position++) {
      const rowHeight = this.#rowHeight(position)
      this.#renderRow(viewport, position, y, rowWidth, hasFocus)
      this.#renderedRows.push({position, minY: y, maxY: y + rowHeight})
      y += rowHeight
    }

    if (this.#hasScrollbar) {
      this.#renderScrollbar(viewport, queryHeight, bodyHeight, totalHeight)
    }

    if (!this.#isInteractive) {
      viewport.restyle(this.#disabledStyle(), undefined, {merge: true})
    }
  }

  #renderQuery(viewport: Viewport, hasFocus: boolean) {
    viewport.write(QUERY_PROMPT, new Point(0, 0), this.#promptStyle())
    const x = unicode.lineWidth(QUERY_PROMPT)
    if (this.#query) {
      viewport.write(this.#query, new Point(x, 0), this.#rowStyle())
    } else {
      viewport.write(
        QUERY_PLACEHOLDER,
        new Point(x, 0),
        this.#placeholderStyle(),
      )
    }

    if (!hasFocus) {
      return
    }

    if (this.#query) {
      viewport.write(
        ' ',
        new Point(x + unicode.lineWidth(this.#query), 0),
        this.#textCursorStyle(),
      )
    } else {
      viewport.write(
        QUERY_PLACEHOLDER[0],
        new Point(x, 0),
        this.#placeholderStyle().merge(this.#textCursorStyle()),
      )
    }
  }

  #renderRow(
    viewport: Viewport,
    position: number,
    y: number,
    rowWidth: number,
    hasFocus: boolean,
  ) {
    const index = this.#visible[position]
    const {lines} = this.#choices[index]
    const isCursor = position === this.#cursor
    const isSelected = this.#selected.has(index)
    const isHighlighted = isCursor && hasFocus
    const style = isHighlighted ? this.#cursorStyle() : this.#rowStyle()
    const markers = this.#multiple ? MARKERS.multiple : MARKERS.single

    lines.forEach((line, lineIndex) => {
      const lineY = y + lineIndex
      if (isHighlighted) {
        viewport.write(' '.repeat(rowWidth), new Point(0, lineY), style)
      }

      let x = 0
      if (lineIndex === 0) {
        viewport.write(
          isCursor ? CURSOR : NO_CURSOR,
          new Point(x, lineY),
          style,
        )
      }
      x += CURSOR_WIDTH

      if (this.#showMarkers) {
        if (lineIndex === 0) {
          viewport.write(
            isSelected ? markers.checked : markers.unchecked,
            new Point(x, lineY),
            style,
          )
        }
        x += MARKER_WIDTH
      }

      viewport.write(line, new Point(x, lineY), style)
    })
  }

  #renderScrollbar(
    viewport: Viewport,
    top: number,
    bodyHeight: number,
    totalHeight: number,
  ) {
    let heightAbove = 0
    for (let position = 0; position < this.#scrollOffset; position++) {
      heightAbove += this.#rowHeight(position)
    }

    const thumbStart = Math.floor((heightAbove * bodyHeight) / totalHeight)
    const thumbEnd = Math.max(
      thumbStart + 1,
      Math.ceil(((heightAbove + bodyHeight) * bodyHeight) / totalHeight),
    )
    const x = viewport.contentSize.width - SCROLLBAR_WIDTH
    for (let y = 0; y < bodyHeight; y++) {
      const isThumb = y >= thumbStart && y < thumbEnd
      viewport.write(
        isThumb ? SCROLLBAR_THUMB : SCROLLBAR_TRACK,
        new Point(x, top + y),
        isThumb ? this.#scrollThumbStyle() : this.#scrollTrackStyle(),
      )
    }
  }

  #rowStyle(): Style {
    return this.purpose.text()
  }

  #cursorStyle(): Style {
    return new Style({
      foreground: this.purpose.selectionTextColor,
      background: this.purpose.hoverBackgroundColor,
      bold: true,
    })
  }

  #promptStyle(): Style {
    return this.purpose.text({tone: 'accent'})
  }

  #placeholderStyle(): Style {
    return this.purpose.text({tone: 'placeholder'})
  }

  #textCursorStyle(): Style {
    return new Style({inverse: true})
  }

  #scrollThumbStyle(): Style {
    return new Style({
      foreground: this.purpose.hoverBackgroundColor,
      background: this.purpose.hoverBackgroundColor,
    })
  }

  #scrollTrackStyle(): Style {
    return new Style({
      foreground: this.purpose.pressedBackgroundColor,
      background: this.purpose.pressedBackgroundColor,
    })
  }

  #disabledStyle(): Style {
    return new Style({dim: true})
  }
}

function defaultFilter(query: string, label: string) {
  return label.toLowerCase().includes(query.toLowerCase())
}

function indicesOf<T>(values: readonly T[], choices: Choice<T>[]): number[] {
  return values.flatMap(value => {
    const index = choices.findIndex(choice => choice.value === value)
    return index === -1 ? [] : [index]
  })
}

function sameSelection<T>(
  lhs: T | readonly T[] | undefined,
  rhs: T | readonly T[] | undefined,
) {
  if (Array.isArray(lhs) && Array.isArray(rhs)) {
    return (
      lhs.length === rhs.length &&
      lhs.every((value, index) => value === rhs[index])
    )
  }
  return lhs === rhs
}

function sameChoices<T>(choices: Choices<T>, current: Choice<T>[]) {
  return (
    choices.length === current.length &&
    choices.every(
      ([label, value], index) =>
        label === current[index].label && value === current[index].value,
    )
  )
}

function isTextKey(event: KeyEvent) {
  return !event.ctrl && !event.alt && !event.gui && isKeyPrintable(event)
}

function isRepeatedChar(buffer: string) {
  return [...buffer].every(char => char === buffer[0])
}

const TYPEAHEAD_RESET_MS = 1000
const CURSOR = '› '
const NO_CURSOR = '  '
const CURSOR_WIDTH = 2
const MARKER_WIDTH = 2
const SCROLLBAR_WIDTH = 1
const SCROLLBAR_THUMB = '█'
const SCROLLBAR_TRACK = ' '
const QUERY_PROMPT = '/ '
const QUERY_PLACEHOLDER = 'Type to filter'
const NO_MATCHES = 'No matches'
const NO_CHOICES = 'No choices'

const MARKERS: Record<
  'multiple' | 'single',
  Record<'unchecked' | 'checked', string>
> = {
  multiple: {
    unchecked: '☐ ',
    checked: '☑ ',
  },
  single: {
    unchecked: '◯ ',
    checked: '⦿ ',
  },
}
