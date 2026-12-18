# `@teaui/elm`: build plan

Status: implemented on branch `elm` (all five phases). User docs:
`packages/elm/README.md` and `apps/docs/docs/elm.mdx`. Written against `main`
at `58c774e` (`@teaui/*` 1.31.29, Node 24, pnpm 12.6, Elm 0.19.2).

`@teaui/elm` lets an Elm program drive a TeaUI screen. Elm holds the model and
describes a tree of TeaUI components; TeaUI does layout, focus, mouse, text
editing, and drawing.

### Implementation notes

Where the build differs from the plan below, or the plan was silent:

- **Not private.** `@teaui/cli` depends on `@teaui/elm` (for `teaui example
--elm`), so `@teaui/elm` cannot stay `"private": true`. It follows the other
  packages; it must be published by hand once before the next release.
- **Element table.** `packages/core/lib/elements.ts` has `createView`,
  `updateView`, `registerElement`, and the child helpers (`insertView`,
  `removeView`). React keeps only its text and Grid-column elements, and its
  `registerElement` registers in the core table, so `@teaui/code/react` and
  friends also work for Elm.
- **`TeaUI.Effect.program`** takes `perform : effect -> TeaUI.Effect.Effect
msg`, not `effect -> Cmd msg`: queries (`measure`) must be visible to the
  wrapper. `TeaUI.Effect.cmd` wraps any `Cmd`.
- **Children are placed front to back.** Tabs adds each section's title as it
  arrives, so back-to-front insertion reversed the titles.
- **Props that need children.** A new view is updated once more after its
  children are added: a Page's `activeIndex` is ignored while it has no
  sections.
- **ScrollableList** ignored `data` (and `keepAtBottom`, `showScrollbars`) in
  `update()`, so items added to a React list's `data` never appeared. Fixed in
  core: `update()` applies every prop, with defaults for missing ones.
- **Inline displays.** Core `Root` asked for the whole terminal, so an inline
  display with `height: 'natural'` was always full height, in React too.
  `Screen.start` now tells a root view that implements `ScreenRoot`
  (`screenDisplayWillStart(display)`) which display it starts, and a `Root`
  fits a natural-height display unless its `fill` prop says otherwise.
  `TeaUI.onResize` reports the region's size, which grows and shrinks with
  the content.
- **Input `onSubmit`** needs `multiline: 'submit'`; `Attr.multiline` takes the
  mode string.
- **New adapters,** found while writing the Elm examples: an input's
  `formatStyle` (for `format`), and a plot's `yLabelFormat` (for `yLabels`).
- **`once` mode** ignores `NO_COLOR`: it disables color, not interaction.
- **Tests that need the compiler** (`e2e/`, the fixture and sample-bundle
  checks) skip, with a warning, when `elm` does not run. `bun run test:elm` runs
  `elm-test`. The CLI's compiled Elm examples (`samples.js`) are committed.
- **`TeaUI.lazy`** is not implemented: memoizing on reference equality needs
  kernel code, which only `elm/*` packages may have. Encoding is fast enough
  for the examples.
- **Open questions:** 1. moved the table into core; 2. compiler tests skip
  when it is missing; 3. Elm examples are a separate registry in the CLI
  (`lib/examples/elm.ts`), shown with `--elm`, with the Core props; 4. Ctrl+C exits immediately (TeaUI's `quitChar`), and `screen.quitChar` can
  turn it off; 5. `TeaUI.*`.

### Phase 0 answers

All ten questions, answered with Elm 0.19.2 and `elm make` output run under
Node 24:

1. `elm --version` prints `0.19.2` (from Nix; Santa blocks the npm binary on
   the machine the plan was written on).
2. Evaluating the compiled file with `new Function(source).call(scope)` works
   from an ES module; `loadElm` does that.
3. Yes: `init`'s commands arrive after a timer, so a subscriber attached right
   after `init()` gets the first render.
4. The first update's port messages arrive inside `send`. A second `send` in
   the same tick delivers its messages after a timer. Messages from one
   `Cmd.batch` arrive in reverse order, so nothing may depend on their order.
5. Yes, through a symlink in `node_modules` too.
6. Yes, core `Text` renders embedded SGR.
7. Yes, a port no Elm code uses is missing from `app.ports`.
8. Yes, `Time.every` fires under Node and its renders reach the host.
9. Yes, with `globalThis.XMLHttpRequest` from `xhr2` (`e2e/http.e2e.test.ts`).
10. Yes: a command and the render from one update are delivered in one
    synchronous loop, before a microtask runs.

## Goal

```elm
view : Model -> TeaUI.Node Msg
view model =
    TeaUI.stack [ Attr.direction Attr.Down, Attr.gap 1 ]
        [ TeaUI.text [] ("Count: " ++ String.fromInt model.count)
        , TeaUI.button
            [ Attr.title "+1", Attr.hotKey "c", Events.onClick Increment ]
            []
        ]
```

```ts
import {loadElm, run} from '@teaui/elm'

const Elm = await loadElm(new URL('./build/main.js', import.meta.url))
await run(Elm.Main, {flags: {name: 'world'}})
```

Out of scope:

- Layout or drawing in Elm. That is what elm-pages `Tui` does, and it is the
  reason `dillonkearns/elm-tui` needs a 7,000-line `Tui.Layout`.
- Running elm-pages `Tui` programs on TeaUI.
- Publishing to package.elm-lang.org (see decision 3).

## How it works

```
  Elm (Platform.worker)                       Node (@teaui/elm)
  ─────────────────────                       ─────────────────
  update msg model
  view model ── encode ──▶ teauiOut port ──▶ applyTree: diff against the last
                                             tree, construct / update / move /
                                             remove TeaUI views, screen.render()

  look up handler in  ◀── teauiIn port ◀──── a view calls onClick / onChange;
  the tree it sent,                          the host batches the events and
  decode args, update                        sends them
```

Scrolling, hover, Tab traversal, typing in an `Input`, and resizing all happen
inside TeaUI views and never reach Elm unless the view declared a handler for
them.

## Decisions

1. **`Platform.worker` and two ports.** The other option was `Browser.element`
   with a fake `document` whose "DOM nodes" wrap TeaUI views, which would reuse
   Elm's own virtual-DOM differ and give `Html.Lazy` for free. It was rejected
   because it depends on roughly two dozen kernel-internal DOM calls in
   `elm/virtual-dom` and `elm/browser`. Keep it in mind if the differ in Phase
   1 turns out to be the hard part.
2. **Diff in JS, not Elm.** Elm sends the whole tree after every update. The
   host compares it with the previous tree. This mirrors the React reconciler,
   which also hands a view its full props through `view.update(props)`.
3. **Ship the Elm sources inside the npm package.** Apps add
   `node_modules/@teaui/elm/elm/src` to `source-directories` in `elm.json`.
   This keeps the Elm half and the JS half on one version, lets the library own
   its port module, and avoids needing a separate repository for an Elm
   package.
4. **Modules are named `TeaUI.*`, not `Tui.*`.** elm-pages and
   `dillonkearns/elm-tui` already use `Tui.*`.
5. **Views own interaction state.** Scroll offsets, focus, cursor position, and
   selection live in the TeaUI views. Elm sees them through events and changes
   them through commands addressed by `id`.
6. **One element table.** Move the `tui-*` → constructor switch out of
   `packages/react/lib/reconciler.ts` into `@teaui/core`, so React and Elm
   cannot drift. `@teaui/elm` must not depend on `@teaui/react`.

## What elm-pages `Tui` taught us

Read from `src/Tui.elm`, `src/Tui/*.elm`, `src/Test/Tui.elm`,
`generator/src/tui-runtime.js`, `generator/src/tui-parser.js`, and
`docs/tui-performance.md`.

| What elm-pages does                                                                                                                                                                                  | What we do                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One round trip per frame: a single `tui-render-and-wait` request carries the screen and the subscriptions. They report this halved latency.                                                          | One outgoing message per update carries the tree and its handlers. No separate "subscribe" message.                                                       |
| Events that arrive while Elm is busy are queued and delivered as one batch; all are folded through `update` before one `view`.                                                                       | The host sends an array of events per port message. Elm folds them all, then calls `view` once.                                                           |
| Scroll, resize, and tick events are coalesced in the queue (net scroll delta, last resize wins, one tick per interval).                                                                              | Coalesce in the host's queue the same way, for the events TeaUI forwards.                                                                                 |
| `Sub` is a data type. Elm sends "interests" so the runtime only turns on mouse and paste reporting when asked.                                                                                       | The handlers present in the tree are the interests. The host attaches a callback only for a handler Elm declared, and forwards nothing else.              |
| Effects run one after another and the loop waits for each before the next render.                                                                                                                    | Use real `Cmd` and `Sub`. `Time.every`, `Task`, and app ports run concurrently for free.                                                                  |
| `init` and `update` do not receive the terminal size. That broke mouse hit-testing in the layout library; the fix was an `onResize` that also fires once at start, plus an `UpdateContext` argument. | `init` receives a `Context` with the size. TeaUI does hit-testing, so Elm rarely needs it.                                                                |
| `dillonkearns/elm-tui` keeps scroll, selection, focus, search, and tree state in an opaque `State`, and adds effects such as `resetScroll` and `focusPane`.                                          | Decision 5. Provide the same escape hatches as commands: `TeaUI.focus "id"`, later `scrollTo` and friends.                                                |
| `Program` is opaque and the config record is frozen; new features arrive as pipeable modifiers.                                                                                                      | Keep `TeaUI.program`'s record to four fields. Add options through a second function, not new fields.                                                      |
| Unknown events decode to `Nothing` and are skipped.                                                                                                                                                  | Both ports carry `Json.Value`. Unknown event types and stale handler paths are dropped, never thrown.                                                     |
| Text is stripped of control characters before it reaches the terminal.                                                                                                                               | Strip `ESC` and other C0 controls from plain text props in the host. Only the styled-text API may produce SGR.                                            |
| `data` loads before `init`, while the terminal is still in normal mode, so failures print normally.                                                                                                  | Start Elm before the screen. A flags or `init` crash prints to a normal terminal.                                                                         |
| Terminal restore runs on `exit`, `SIGINT`, and `SIGTERM`, and disables mouse reporting before leaving raw mode.                                                                                      | TeaUI's `Screen` owns terminal restore. The host must call `screen.exit()` if Elm throws inside a port call, and Phase 1 tests that.                      |
| `programOrScript` falls back to a plain script when stdout is not a TTY, or `CI`, `NO_COLOR`, or `TERM=dumb` is set.                                                                                 | Phase 5: a `once` mode that renders one frame with `renderToAnsi` and exits.                                                                              |
| `ELM_TUI_DEBUG=1` writes input traces to a file, because stdout is the UI.                                                                                                                           | `TEAUI_ELM_DEBUG=<file>` logs every protocol message. Route `Debug.log` through `interceptConsoleLog` so it cannot corrupt the screen.                    |
| `Test.Tui` runs a program in pure Elm: press keys, assert on the rendered screen. It works because the screen is Elm data.                                                                           | Our tree is Elm data but layout is not, so pure-Elm tests can assert on the tree only. Rendered output is tested from JS with `TestProgram`. See Testing. |
| The Elm package (12.x) and the npm package (3.x) are versioned separately.                                                                                                                           | Decision 3, plus a protocol version in the flags that the Elm side checks at `init`.                                                                      |
| The renderer does cell diffing, synchronized output, SGR caching, and input parsing.                                                                                                                 | Nothing. TeaUI already owns the terminal.                                                                                                                 |

One warning from their notes: adding a `Context ->` argument to `update` inside
the config record hung the Elm compiler (`thread blocked indefinitely in an
MVar operation`). If the compiler hangs on our config record, that is the
likely cause; pass the function outside the record.

## Wire protocol

Both ports carry `Json.Value`. `PROTOCOL_VERSION` starts at 1 and is defined
once in `lib/protocol.ts` and once in `TeaUI/Internal/Protocol.elm`.

Flags, built by the host:

```json
{"teaui": {"protocol": 1, "width": 120, "height": 40}, "app": {"name": "world"}}
```

Elm to host, on `teauiOut`:

```json
{"type": "render", "gen": 12, "ack": 40, "tree": {"…": "…"}}
{"type": "command", "name": "focus", "id": "search"}
{"type": "exit", "code": 0}
```

A node:

```json
{
  "t": "tui-button",
  "k": "optional key for reordering",
  "id": "optional id for commands",
  "p": {"title": "+1", "hotKey": "c"},
  "on": ["onClick"],
  "c": []
}
```

- `p` holds JSON-only props, using TeaUI's own prop names.
- `on` lists handler prop names. The host builds one stable closure per node
  and name, so a view's props do not change identity between renders.
- `gen` increases by one per `render`.
- A `command` and the `render` from the same update should reach the host in
  one synchronous loop, in no guaranteed order (Phase 0, question 10). The host
  queues commands and runs them in a microtask, after that loop, so
  `focus "search"` finds a node that the same update added.

Host to Elm, on `teauiIn`:

```json
{
  "seq": 41,
  "gen": 12,
  "events": [{"path": [0, 1], "name": "onClick", "args": []}]
}
```

- `path` is the list of child indexes from the root of tree `gen`.
- `gen` is the tree the host had applied when the events fired.
- `args` is the handler's arguments, made JSON-safe by the host. Handlers whose
  arguments are not plain JSON (`Date`, `Set`, event objects) need an entry in
  a per-component serializer table.

Two rules that make this safe when messages cross:

- **Handler lookup.** Elm keeps every tree it has sent since the `gen` the host
  last reported, normally one or two. It resolves an event against the tree
  with the event's `gen`. If that tree is gone, the event is dropped.
- **Value props.** Each `render` echoes the last `seq` Elm processed as `ack`.
  When a view has emitted a change at `seq` S, the host ignores a new value for
  that prop from any render with `ack < S`. Without this, fast typing can be
  overwritten by a render computed from an older model. The pairs this applies
  to (`Input` `value`/`onChange`, `Checkbox`, `Toggle`, `Slider`, `Tabs`, …)
  live in one table in `lib/events.ts`.

Host to Elm, on `teauiResize`, only if the port exists:

```json
{"width": 120, "height": 40}
```

## Commands and subscriptions

`Platform.worker` runs real `Cmd` and `Sub`, so the wrapper only maps the app's
into its own message type:

```elm
type Msg msg
    = FromHost Json.Decode.Value
    | App msg

subscriptions config model =
    Sub.batch
        [ Ports.teauiIn FromHost
        , Sub.map App (config.subscriptions model.app)
        ]

update config msg model =
    case msg of
        App appMsg ->
            let
                ( app, cmd ) =
                    config.update appMsg model.app
            in
            render { model | app = app } (Cmd.map App cmd)

        FromHost value ->
            -- fold every event in the batch through config.update,
            -- collecting the commands, then render once
            foldEvents config value model
```

`render` encodes `config.view model.app`, increases `gen`, remembers the tree,
and returns the given command batched with `Ports.teauiOut`.

Commands, by kind:

- **Standard Elm commands** (`Task`, `Process.sleep`, `Random`, `Time.now`)
  pass through `Cmd.map App`.
- **The app's own ports** pass through the same way. `run()` takes a `ports`
  callback that receives `app.ports` right after `init`, before `run()` awaits
  the screen. A subscriber attached after `run()` resolves could miss commands
  sent from `init`.
- **TeaUI commands** (`TeaUI.exit`, `TeaUI.focus`) are outgoing-port commands
  with no reply. The host defers them as described under Wire protocol.
- **HTTP.** `elm/http` needs a global `XMLHttpRequest`, which Node does not
  have. `@teaui/elm` adds no API for this: the README shows setting
  `globalThis.XMLHttpRequest` (for example from the `xhr2` package) before
  calling `run()`, and one e2e test proves `Http.get` works that way.

Subscriptions, by kind:

- **Standard Elm subscriptions** such as `Time.every` pass through
  `Sub.map App`.
- **View-scoped events** are the handlers in the tree.
- **Global events** get one typed incoming port each, starting with
  `port teauiResize : ({ width : Int, height : Int } -> msg) -> Sub msg`, so
  that `TeaUI.onResize` is an ordinary `Sub msg` the app can turn on and off
  from its model. They cannot share `teauiIn`: `Sub` has only `map` and
  `batch`, so a subscription on a shared port would have to produce an app
  message for every unrelated event. The host calls
  `app.ports.teauiResize?.send(size)`, at most once per tick. Add further
  global events (paste, terminal focus) the same way when they are needed.
- **Keys stay in the view** (`TeaUI.hotKey`, `TeaUI.keyboard`), because TeaUI
  routes keys through focus.

There are no queries in the first version. A `Cmd` is opaque, so the wrapper
cannot see a callback to route a reply to. State such as size or scroll offset
is reported through handlers (`onLayout`, `onOffsetChange`). If queries are needed
later, add a second entry point where `update` returns the app's own effect
type and the app supplies `perform : effect -> Cmd msg`. The wrapper can then
carry request/response effects, and pure-Elm tests can simulate effects, which
is what elm-pages gets from its `Effect` type.

## Elm API

```elm
module TeaUI exposing
    ( Program, Context, program
    , Node, node, keyed, text, stack, box, button, input  -- and so on
    , exit, focus, onResize
    )

type alias Program model msg =
    Platform.Program Json.Decode.Value (Model model msg) (Msg msg)

type alias Context =
    { width : Int, height : Int }

program :
    { init : Context -> Json.Decode.Value -> ( model, Cmd msg )
    , update : msg -> model -> ( model, Cmd msg )
    , view : model -> Node msg
    , subscriptions : model -> Sub msg
    }
    -> Program model msg
```

- `Node msg` and `Attribute msg` are opaque. For elements registered from JS,
  the escape hatch is `TeaUI.node "tui-anything" attrs children`.
- `TeaUI.Attr` holds props; `TeaUI.Events` holds handlers. An attribute is
  either `( name, Json.Encode.Value )` or `( name, Json.Decode.Decoder msg )`.
- `update` returns an ordinary `Cmd` and `subscriptions` an ordinary `Sub`.
  There is no custom effect or subscription type; see Commands and
  subscriptions.
- `TeaUI.exit : Int -> Cmd msg` and `TeaUI.focus : String -> Cmd msg` go out on
  `teauiOut`. `TeaUI.onResize : (Context -> msg) -> Sub msg` comes in on
  `teauiResize`.
- The port module is `TeaUI.Internal.Ports`. Elm removes ports that are never
  used, which makes `app.ports.x` undefined in JS. The runtime always uses
  `teauiIn` and `teauiOut`, and `run()` must fail with a clear message if
  either is missing. `teauiResize` is present only when the app uses
  `TeaUI.onResize`.
- Reading files and running processes go through the app's own ports.

## JS API

```ts
export function loadElm(file: URL | string): Promise<ElmModules>
export function run(
  main: ElmMain,
  options?: {
    flags?: unknown
    screen?: Partial<ScreenOptions>
    ports?: (ports: ElmPorts) => void
  },
): Promise<{screen: Screen; root: Root; app: ElmApp; stop(): void}>
export function registerElement(type: string, factory: ViewFactory): void
```

- `loadElm` evaluates the compiled file with a scope object as `this` and
  returns `scope.Elm`. A plain `import` fails because `this` is `undefined` in
  an ES module.
- `run` order: read the terminal size, `main.init({flags})` inside `try`, call
  `options.ports(app.ports)`, subscribe to `teauiOut`, keep only the newest
  tree, `Screen.start(root)`, apply the tree.
- `applyTree(root, previous, next)`: same tag and key means compare props with
  the same deep equality as `packages/react/lib/isSame.ts` and call
  `view.update(fullProps)` only if something changed. Children match by key,
  then by position and tag; use `Container.add(child, at)` and
  `removeChild(child)`. One `screen.render()` per applied tree.

## Repository layout

```
packages/elm/
  package.json          "private": true until the first manual publish
  lib/index.ts          run, loadElm, registerElement
  lib/protocol.ts       wire types, PROTOCOL_VERSION
  lib/applyTree.ts      the differ
  lib/events.ts         handler closures, batching, seq/ack, value-prop table
  lib/loadElm.ts
  elm/elm.json          application type, for elm-test and elm-format
  elm/src/TeaUI.elm
  elm/src/TeaUI/Attr.elm, Events.elm
  elm/src/TeaUI/Internal/Node.elm, Encode.elm, Route.elm, Ports.elm, Protocol.elm
  elm/tests/
  examples/counter/     elm.json, src/Main.elm, run.mjs
  tests/                vitest, no Elm compiler needed
  e2e/                  vitest, needs the Elm compiler
```

Things outside `packages/elm` that change:

- `packages/core/lib/elements.ts` (new): `createView(type, props)` and
  `registerElement`. `packages/react/lib/reconciler.ts` calls it and keeps only
  its text cases (`tui-br`, `tui-style`, `tui-text`, grid columns).
- `.gitignore`: add `elm-stuff/`.
- `shared/check.js`: add `.elm` to `HASHABLE_EXTENSIONS` only if a build step
  ever reads Elm sources.
- Root `package.json`: `trustedDependencies` may need `elm`, `elm-format`,
  and `elm-test` if Bun blocks their install scripts.

`shared/bump.js` bumps every `packages/*/package.json`, and `bun run ci:publish`
publishes every package that is not private. Keep `"private": true` until Colin
has done the first publish by hand:

```bash
npm login
bun --cwd packages/elm publish --access public
```

## Phases

Each phase ends with `bun run format && bun run check && bun run test` passing, per
`AGENTS.md`.

### Phase 0: spike (throwaway, in `/tmp`, not committed)

Build a counter: Elm `Platform.worker` with two ports, a 50-line Node script
that turns `{t, p, on, c}` into `Stack`, `Text`, and `Button`.

Answer these and write the answers into the table at the top of this document:

1. Does `elm --version` print `0.19.1`?
2. Does evaluating the compiled file with a scope `this` work from an ES
   module?
3. Does a subscriber attached on the line after `Elm.Main.init()` receive the
   render that `init` sent?
4. Is a render delivered inside `app.ports.teauiIn.send(...)`? What about a
   second update in the same tick, for example from `Time.every`?
5. Can a port module live in a second `source-directories` entry under
   `node_modules`, including through Bun's workspace symlinks?
6. Does core `Text` render SGR embedded in `text`?
7. Is a port that no Elm code uses missing from `app.ports`?
8. Does `Time.every` fire under Node, and does its render reach the host?
9. Does `Http.get` work after `globalThis.XMLHttpRequest` is set from `xhr2`?
10. When one update returns both `TeaUI.focus` and a new tree, do both arrive
    before a microtask queued by the first one runs?

Done when: pressing `c` and clicking the button both increment the counter in a
real terminal and under `TestProgram`.

### Phase 1: host (no Elm needed)

1. Scaffold `packages/elm` from `packages/subprocess` (package.json,
   tsconfig, vitest config, README).
2. Move the element table into core. React tests must pass unchanged.
3. `protocol.ts`, `applyTree.ts`, `events.ts`, `run()` against a fake
   `{ports}` object.
4. Tests feed hand-written JSON trees and assert with snapshots: create,
   update, remove, keyed reorder, handler fires with the right path and `gen`,
   stale-`ack` value is ignored, Elm throwing restores the terminal, a
   `focus` command sent before its node's `render` still lands, the `ports`
   callback runs before the first tree, a resize is sent only when
   `teauiResize` exists.

Done when: a test mounts a tree with a `Button`, sends a click with
`t.sendMouse`, and observes the event on the fake `teauiIn`.

### Phase 2: Elm library

1. `TeaUI`, `TeaUI.Attr`, `TeaUI.Events`, and the internal modules, for
   `stack`, `box`, `text`, `button`, `input`, `space`, `separator`.
2. The wrapper from Commands and subscriptions, with `TeaUI.exit`,
   `TeaUI.focus`, and `TeaUI.onResize`.
3. `elm-test`: encoder output, path routing, dropped stale events, batch
   folding, protocol version mismatch.
4. `examples/counter`, and one e2e test that compiles it and drives it with
   `TestProgram`. A second example uses `Time.every` and an app port, and
   its e2e test checks both reach the model.
5. Contract fixtures: a script compiles a small Elm worker, writes the encoded
   trees for a set of sample views to `packages/elm/fixtures/*.json`, and those
   files are committed. Switch Phase 1's host tests to read the same files.

Done when: `node packages/elm/examples/counter/run.mjs` works in a terminal.

### Phase 3: component coverage

- Tier 1, JSON-only props: the remaining components whose props are strings,
  numbers, booleans, enums, and callbacks (checkbox, radio, toggle, slider,
  progress, spinner, scrollable, tabs, accordion, collapsible, modal, drawer,
  alert, callout, badge, header, hotkey, keyboard, mouse, …).
- `Style` and `Color` props: Elm sends a plain record, the host builds
  `new Style(...)`.
- Styled text: Elm sends spans, the host joins them into one SGR string.
- Tier 2, props that are functions returning a view or a string
  (`ScrollableList.renderItem`, `Tree` render, `Table` `format`, `Input`
  `format`, `Canvas`): Elm sends pre-rendered children or pre-formatted
  strings, and the host supplies a function that indexes into them. Decide per
  component; list anything left out in the README.
- `TeaUI.lazy`, if encoding the whole tree per update shows up in profiles.
- The HTTP recipe in the README, and its e2e test (`xhr2` as a dev dependency
  only).

Done when: every component in `packages/cli/lib/examples/catalog.ts` is either
exposed in Elm or listed as unsupported, and a test fails if a new one is added
without doing either.

### Phase 4: developer experience

- `teaui-elm build` and `teaui-elm dev` (run `elm make`, restart on change).
- `packages/cli/frameworks/elm` template.
- `apps/docs/docs/elm.mdx`, and a row in `AGENTS.md` under "Repository
  Structure".
- CLI examples for Elm. `Framework` is `'react' | 'core'` and `Availability`
  uses `'both'`, so a third framework needs a type change first.

### Phase 5: later

- `TeaUI.Test`: start a program, fire a handler by selector, assert on the
  tree, in pure Elm.
- `once` mode for non-TTY output.
- The effect-as-data entry point, if queries or simulated effects are wanted.
- Remove `"private": true` and publish.

## Testing

| Layer      | Tool                  | Needs `elm` | What it proves                                        |
| ---------- | --------------------- | ----------- | ----------------------------------------------------- |
| Host       | vitest, `TestProgram` | no          | A JSON tree becomes the right views and events        |
| Elm        | `elm-test`            | yes         | A view becomes the right JSON; events reach the model |
| Contract   | committed fixtures    | to refresh  | Both halves agree on the JSON                         |
| End to end | vitest in `e2e/`      | yes         | A compiled program renders and responds               |

Root `bun run test` runs `vitest run` with no root config, so it picks up every
`*.test.ts` in the repository. Either name e2e files so they are not matched and
give them their own script, or accept that `bun run test` needs the Elm compiler.
That is open question 2.

Follow the repository's test rules: prefer `toMatchSnapshot()`, and check each
test fails when the behavior it names is broken.

## Open questions for Colin

1. Move the element table into `@teaui/core` (recommended), or copy it into
   `@teaui/elm` with a parity test?
2. Should tests that need the Elm compiler run as part of `bun run test`? On a
   machine that blocks `elm`, that makes the pre-commit check impossible.
3. Should Elm become a third framework in the CLI examples, or get its own
   examples?
4. Ctrl+C: does the host exit immediately, as elm-pages does, or can the Elm
   program intercept it?
5. `TeaUI.*` as the module namespace?

## Setting up the other machine

```bash
git fetch origin && git switch elm
bun install
bun run build && bun run test # baseline, before any change

mkdir -p /tmp/teaui-elm-spike && cd /tmp/teaui-elm-spike
bun init -y && bun add elm elm-test elm-format
bunx elm --version               # 0.19.1
```

If `bunx elm --version` is killed or blocked, stop. Nothing after Phase 1 can be
verified without it.

## References

- `Platform.worker`:
  https://package.elm-lang.org/packages/elm/core/latest/Platform#worker
- elm/core kernel: https://github.com/elm/core/blob/1.0.5/src/Elm/Kernel/Platform.js
- elm-pages `Tui`: https://github.com/dillonkearns/elm-pages/blob/master/src/Tui.elm
- elm-pages renderer notes:
  https://github.com/dillonkearns/elm-pages/blob/master/docs/tui-performance.md
- `dillonkearns/elm-tui`: https://github.com/dillonkearns/elm-tui
- React reconciler in this repository: `packages/react/lib/reconciler.ts`,
  `apps/docs/docs/reconciler.mdx`
