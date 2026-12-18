import {readFileSync} from 'node:fs'

import {HeadlessProgram, Screen, type View} from '@teaui/core'
import {type ElmModules, loadElm, run, type Running} from '@teaui/elm'

/**
 * The Elm examples. Each is a `TeaUI.program` in
 * `samples/elm/Samples/<module>.elm`, compiled into `samples/elm/samples.js`
 * by `bun run elm-samples`.
 */
export interface ElmExample {
  module: string
  width: number
  height: number
  /** Capture with a focused screen (default: unfocused) */
  isFocused?: boolean
  /** Milliseconds of animation to run before the capture */
  tick?: number
}

export const ELM_EXAMPLES: Readonly<Record<string, ElmExample>> = {
  accordion: {module: 'Accordion', width: 30, height: 5},
  alert: {module: 'Alert', width: 48, height: 11},
  align: {module: 'Align', width: 21, height: 4},
  alignment: {module: 'Alignment', width: 40, height: 6},
  at: {module: 'At', width: 28, height: 5},
  'auto-legend': {module: 'AutoLegend', width: 48, height: 4, isFocused: true},
  badge: {module: 'Badge', width: 7, height: 1},
  'bar-chart': {module: 'BarChart', width: 16, height: 5},
  box: {module: 'Box', width: 24, height: 5},
  breadcrumb: {module: 'Breadcrumb', width: 40, height: 1},
  button: {module: 'Button', width: 24, height: 3},
  calendar: {module: 'Calendar', width: 22, height: 8},
  callout: {module: 'Callout', width: 32, height: 5},
  canvas: {module: 'Canvas', width: 24, height: 8},
  checkbox: {module: 'Checkbox', width: 24, height: 1},
  collapsible: {module: 'Collapsible', width: 32, height: 8},
  'collapsible-text': {module: 'CollapsibleText', width: 32, height: 4},
  'console-log': {module: 'ConsoleLog', width: 36, height: 5},
  desktop: {module: 'Desktop', width: 44, height: 17},
  digits: {module: 'Digits', width: 12, height: 10},
  drawer: {module: 'Drawer', width: 32, height: 10, tick: 1000},
  dropdown: {module: 'Dropdown', width: 30, height: 12},
  'font-style': {module: 'FontStyle', width: 48, height: 5},
  form: {module: 'Form', width: 32, height: 10},
  geometry: {module: 'Geometry', width: 32, height: 6},
  grid: {module: 'Grid', width: 36, height: 12},
  header: {module: 'Header', width: 48, height: 19},
  hotkey: {module: 'Hotkey', width: 48, height: 3},
  input: {module: 'Input', width: 36, height: 21},
  keyboard: {module: 'Keyboard', width: 32, height: 3},
  legend: {module: 'Legend', width: 48, height: 8},
  'line-chart': {module: 'LineChart', width: 24, height: 6},
  log: {module: 'Log', width: 36, height: 5},
  logo: {module: 'Logo', width: 16, height: 7},
  modal: {module: 'Modal', width: 36, height: 10},
  mouse: {module: 'Mouse', width: 40, height: 4},
  page: {module: 'Page', width: 36, height: 11, tick: 1000},
  pane: {module: 'Pane', width: 44, height: 8},
  picker: {module: 'Picker', width: 30, height: 12},
  placement: {module: 'Placement', width: 40, height: 8},
  plot: {module: 'Plot', width: 27, height: 9},
  pressable: {module: 'Pressable', width: 40, height: 6},
  progress: {module: 'Progress', width: 36, height: 19},
  radio: {module: 'Radio', width: 28, height: 5},
  'radio-group': {module: 'RadioGroup', width: 32, height: 5},
  scrollable: {module: 'Scrollable', width: 40, height: 17},
  'scrollable-list': {module: 'ScrollableList', width: 36, height: 13},
  separator: {module: 'Separator', width: 36, height: 20},
  skeleton: {module: 'Skeleton', width: 44, height: 13},
  slider: {module: 'Slider', width: 44, height: 27},
  space: {module: 'Space', width: 40, height: 14},
  spinner: {module: 'Spinner', width: 44, height: 16},
  stack: {module: 'Stack', width: 44, height: 13},
  table: {module: 'Table', width: 42, height: 18},
  tabs: {module: 'Tabs', width: 36, height: 10},
  text: {module: 'Text', width: 36, height: 11},
  toggle: {module: 'Toggle', width: 32, height: 9},
  'toggle-group': {module: 'ToggleGroup', width: 36, height: 11},
  'track-mouse': {module: 'TrackMouse', width: 24, height: 5},
  tree: {module: 'Tree', width: 30, height: 10},
  window: {module: 'Window', width: 44, height: 10},
  zstack: {module: 'Zstack', width: 44, height: 15},
}

/**
 * Catalog components that Elm programs do not get, and what to use instead.
 */
export const ELM_UNSUPPORTED: Readonly<Record<string, string>> = {
  br: 'React only: put "\\n" in TeaUI.text',
  style: 'React only: use TeaUI.styledText',
  code: 'in @teaui/code: registerElement it from JavaScript, then use TeaUI.node',
  image:
    'in @teaui/image: registerElement it from JavaScript, then use TeaUI.node',
  subprocess:
    'in @teaui/subprocess: registerElement it from JavaScript, then use TeaUI.node',
}

export function elmExampleSource(example: ElmExample): string {
  return readFileSync(
    new URL(`./samples/elm/Samples/${example.module}.elm`, import.meta.url),
    'utf8',
  ).trimEnd()
}

let bundle: Promise<ElmModules> | undefined

function samples(): Promise<ElmModules> {
  bundle ??= loadElm(new URL('./samples/elm/samples.js', import.meta.url))
  return bundle
}

/**
 * Runs an Elm example on a headless screen, and returns its first frame.
 */
export async function captureElmExample(example: ElmExample): Promise<string> {
  const Elm = await samples()
  const main = Elm.Samples?.[example.module]
  if (!main) {
    throw new Error(
      `The Elm examples do not include Samples.${example.module}. Run bun run elm-samples.`,
    )
  }

  const originalStart = Screen.start
  let program: HeadlessProgram | undefined
  let screen: Screen | undefined
  Screen.start = (async (view: View) => {
    program = new HeadlessProgram({cols: example.width, rows: example.height})
    screen = new Screen(program, view, {isFocused: example.isFocused ?? false})
    screen.start()
    return [screen, program, view]
  }) as unknown as typeof Screen.start

  let running: Running | undefined
  try {
    let rendered!: () => void
    const firstRender = new Promise<void>(resolve => {
      rendered = resolve
    })
    running = (await run(main, {
      mode: 'interactive',
      interceptConsole: false,
      size: {width: example.width, height: example.height},
      screen: {exit() {}},
      ports(ports) {
        ports.teauiOut.subscribe?.(message => {
          if ((message as {type?: string})?.type === 'render') {
            rendered()
          }
        })
      },
    })) as Running
    await firstRender
    // the host applies the tree (and init's commands) in a microtask
    await new Promise(resolve => setTimeout(resolve, 0))
    if (example.tick) {
      screen!.tick(example.tick)
      screen!.render()
    }
    return program!.terminal.output
  } finally {
    Screen.start = originalStart
    running?.stop()
    screen?.stop()
  }
}
