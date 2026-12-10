import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

export interface ElmPort {
  subscribe?(callback: (value: unknown) => void): void
  unsubscribe?(callback: (value: unknown) => void): void
  send?(value: unknown): void
}

export type ElmPorts = Record<string, ElmPort>

export interface ElmApp {
  ports?: ElmPorts
}

export interface ElmMain {
  init(options?: {flags?: unknown}): ElmApp
}

/** The compiled modules, e.g. `Elm.Main`, or `Elm.Examples.Counter`. */
export interface ElmModules {
  [name: string]: ElmMain & ElmModules
}

/**
 * Loads the output of `elm make`. The compiled file attaches its modules to
 * `this`, which is undefined in an ES module, so it cannot be imported; it is
 * evaluated with a scope object instead.
 */
export async function loadElm(file: URL | string): Promise<ElmModules> {
  const path = file instanceof URL ? fileURLToPath(file) : file
  return evaluateElm(await readFile(path, 'utf8'))
}

export function evaluateElm(source: string): ElmModules {
  const scope: {Elm?: ElmModules} = {}
  new Function(source).call(scope)
  if (!scope.Elm) {
    throw new Error('The file did not define any Elm modules')
  }
  return scope.Elm
}
