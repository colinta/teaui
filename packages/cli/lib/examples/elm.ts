import {readFileSync} from 'node:fs'

import {HeadlessProgram, Screen, type View} from '@teaui/core'
import {type ElmModules, loadElm, run, type Running} from '@teaui/elm'

/**
 * The Elm examples. Each is a `TeaUI.program` in
 * `samples/elm/Samples/<module>.elm`, compiled into `samples/elm/samples.js`
 * by `pnpm elm-samples`.
 */
export interface ElmExample {
  module: string
  width: number
  height: number
}

export const ELM_EXAMPLES: Readonly<Record<string, ElmExample>> = {
  button: {module: 'Button', width: 24, height: 3},
  text: {module: 'Text', width: 36, height: 11},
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
      `The Elm examples do not include Samples.${example.module}. Run pnpm elm-samples.`,
    )
  }

  const originalStart = Screen.start
  let program: HeadlessProgram | undefined
  let screen: Screen | undefined
  Screen.start = (async (view: View) => {
    program = new HeadlessProgram({cols: example.width, rows: example.height})
    screen = new Screen(program, view, {isFocused: false})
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
    return program!.terminal.output
  } finally {
    Screen.start = originalStart
    running?.stop()
    screen?.stop()
  }
}
