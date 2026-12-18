# @teaui/elm

Write TeaUI terminal applications in [Elm](https://elm-lang.org). Your program
describes a tree of TeaUI components after every update; `@teaui/elm` turns it
into TeaUI views, and sends the views' events back to your program as messages.
Layout, focus, the mouse, scrolling, and text editing are TeaUI's.

```elm
module Main exposing (main)

import TeaUI
import TeaUI.Attr as Attr
import TeaUI.Events as Events


type Msg
    = Increment
    | Quit


main : TeaUI.Program Int Msg
main =
    TeaUI.program
        { init = \_ _ -> ( 0, Cmd.none )
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }


update : Msg -> Int -> ( Int, Cmd Msg )
update msg count =
    case msg of
        Increment ->
            ( count + 1, Cmd.none )

        Quit ->
            ( count, TeaUI.exit 0 )


view : Int -> TeaUI.Node Msg
view count =
    TeaUI.stackDown [ Attr.gap 1 ]
        [ TeaUI.text [] ("Count: " ++ String.fromInt count)
        , TeaUI.button [ Attr.title "+1", Attr.hotKey "c", Events.onClick Increment ] []
        , TeaUI.hotKey [ Attr.hotKey "q", Events.onPress Quit ]
        ]
```

```js
// run.mjs
import {loadElm, run} from '@teaui/elm'

const Elm = await loadElm(new URL('./build/main.js', import.meta.url))
await run(Elm.Main)
```

## Setup

`teaui create my-app -f elm` (from `@teaui/cli`) creates a project. By hand:

```bash
npm install @teaui/elm @teaui/core
npm install --save-dev elm@0.19.2-0
```

The Elm sources ship inside the npm package. Add them to `elm.json`, and make
`elm/json` a direct dependency:

```json
"source-directories": ["src", "node_modules/@teaui/elm/elm/src"]
```

Then build and run:

```bash
bunx teaui-elm build          # elm make src/Main.elm --output build/main.js
node run.mjs
bunx teaui-elm dev            # rebuild and restart run.mjs on every change
```

`teaui-elm build --optimize` compiles with `elm make --optimize`. Both commands
find the compiler in `$ELM`, on the `PATH`, or in `node_modules/.bin`.

## The Elm API

| Module         | What it has                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `TeaUI`        | `program`, every element (`stackDown`, `button`, `input`, `table`, …), `node`, `exit`, `focus`, `onResize` |
| `TeaUI.Attr`   | Props, named as in TeaUI: `Attr.title "Save"` is the `title` prop. Any other prop: `string`, `int`, `json` |
| `TeaUI.Events` | Handlers: `onClick`, `onInput`, `onCheck`, `onSelectRow`, `onKey`, … Any other: `on "onName" decoder`      |
| `TeaUI.Style`  | Styles, colors, and styled text spans for `TeaUI.styledText`                                               |
| `TeaUI.Effect` | Effects as data, and queries such as `measure`                                                             |
| `TeaUI.Test`   | Pure Elm tests of a program's tree, model, and effects                                                     |

Elements registered from JavaScript with `registerElement` (for example
`@teaui/subprocess`) work through `TeaUI.node "tui-subprocess" attrs children`.

`teaui example <name> --elm` shows the Elm version of every component example.

## Views keep their state

Scroll offsets, focus, the cursor and text of an input, and expanded tree items
live in the TeaUI views. Your program hears about them through handlers, and
can set them through props. An input with `Attr.value` and `Events.onInput` is
controlled by your model; one without `Attr.value` keeps its own text.

Use `Attr.key` on children that move, so that they keep their views (and focus).
Use `Attr.id` to name an element for `TeaUI.focus "id"` and
`TeaUI.Effect.measure "id"`.

## Commands and subscriptions

`update` returns ordinary `Cmd`s and `subscriptions` ordinary `Sub`s:
`Time.every`, `Task`, `Random`, and your own ports all work.

- `TeaUI.exit code` restores the terminal and exits.
- `TeaUI.focus "id"` focuses an element, even one added by the same update.
- `TeaUI.onResize` reports the size the program draws in: the terminal, or in
  an inline display, the region, which grows and shrinks with a natural height.
  `init` receives the starting size.
- Global keys are a `TeaUI.hotKey` in the view; keys that nothing handles reach
  a `TeaUI.keyboard`'s `Events.onKey`.

Your own ports are on `app.ports`. `run()` hands them to a `ports` callback right
after `init`, before the screen starts, so that nothing sent from `init` is
missed:

```js
await run(Elm.Main, {
  flags: {name: 'world'},
  ports(ports) {
    ports.save.subscribe(text => writeFileSync('notes.txt', text))
  },
})
```

### HTTP

`elm/http` needs `XMLHttpRequest`, which Node does not have. Set one before
calling `run()`, for example from the [`xhr2`](https://www.npmjs.com/package/xhr2)
package:

```js
import XMLHttpRequest from 'xhr2'
globalThis.XMLHttpRequest = XMLHttpRequest
```

## Effects as data

`TeaUI.Effect.program` takes the same record, plus `perform`: `init` and
`update` return your own effect type, which tests can inspect, and `perform`
turns it into `TeaUI.Effect`s. TeaUI effects can also ask the host questions:

```elm
perform : Effect -> TeaUI.Effect.Effect Msg
perform effect =
    case effect of
        FocusSearch ->
            TeaUI.Effect.focus "search"

        MeasureList ->
            TeaUI.Effect.measure "list" GotListFrame
```

## Testing

`TeaUI.Test` runs a program in Elm, without a terminal (add
`elm-explorations/test` to your `elm.json`):

```elm
T.start Main.config
    |> T.fillIn (T.id "draft") "Buy milk"
    |> T.submit (T.id "draft")
    |> T.ensureHas (T.text "Buy milk")
    |> T.expectModel (.draft >> Expect.equal "")
```

These tests see the tree, not the screen, because layout happens in TeaUI.
Test what the screen shows from JavaScript, by running the compiled program on
a `TestProgram`; see this package's `e2e/` tests.

## Not a terminal

When stdout or stdin is not a terminal, or `CI` or `TERM=dumb` is set, `run()`
prints the first frame (as tall as the view) and returns. `run(main, {mode})`
chooses: `'interactive'`, `'once'`, or `'auto'` (the default).

## Debugging

- `TEAUI_ELM_DEBUG=messages.jsonl node run.mjs` appends every message between
  Elm and the host to a file.
- `console.log`, and so `Debug.log`, is printed after the program exits, because
  stdout is the screen. `TeaUI.consoleLog` shows it while the program runs.

## Limitations

- No `Html.Lazy` equivalent: the whole tree is encoded after every update.
- Props that are functions in TeaUI have Elm replacements: `TeaUI.table` rows of
  formatted cells instead of `format`, `TeaUI.scrollableList` children instead
  of `renderItem`, `Attr.canvasOps` instead of `draw`, `Attr.points` instead of
  `extract`, `Attr.formatStyle` instead of an input's `format`, and
  `Attr.yLabelFormat` instead of a plot's `yLabels`.
- A form's `onValidate` and `onSubmit` cannot return errors to TeaUI: validate
  in your model and show the errors yourself.
- A tree's expanded items cannot be set from Elm.
- `br` and `style` are React-only (use `"\n"` and `TeaUI.styledText`); `code`,
  `image`, and `subprocess` are separate packages: register them from
  JavaScript and use `TeaUI.node`.

## Examples

`examples/` has a counter, a stopwatch (`Time.every` and ports of its own), and
a todo list (`TeaUI.Effect.program`, with `TeaUI.Test` tests). Build one with
`teaui-elm build` in its directory, then `node run.mjs`.

## How it works

`TeaUI.program` is a `Platform.worker`. After every update it encodes the view
as JSON and sends it out the `teauiOut` port; the host turns the JSON into
views, diffing against the previous tree. Handlers become stable JS closures
that send `{path, name, args}` back in the `teauiIn` port, where the Elm side
looks up the handler in the tree it sent. The full design, including how
messages that cross are handled, is in
[`docs/design/elm.md`](../../docs/design/elm.md).
