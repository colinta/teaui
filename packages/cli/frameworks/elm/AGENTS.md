# TeaUI Elm template

An Elm program (`src/Main.elm`) describes a tree of TeaUI components after
every update; `@teaui/elm` turns it into views and sends their events back.

- `npm run dev` rebuilds and restarts on every change; `npm start` builds and
  runs once. `npm run build` writes `build/main.js`.
- `run.mjs` starts the program: `run(Elm.Main, {flags, ports})`. Use its
  `ports` callback for your own ports.
- Read the API in `node_modules/@teaui/elm/elm/src/TeaUI.elm` (elements and
  `program`), `TeaUI/Attr.elm` (props), `TeaUI/Events.elm` (handlers),
  `TeaUI/Style.elm` (styles and colors), `TeaUI/Effect.elm` (effects as data),
  and `TeaUI/Test.elm` (tests).

## Rules

- Props use TeaUI's names: `Attr.title "Save"` is the `title` prop. Anything
  without a helper: `Attr.string`, `Attr.int`, `Attr.bool`, `Attr.json`.
- Views keep their own state (focus, scrolling, cursor, expanded tree items).
  Your model hears about changes through handlers (`Events.onInput`), and
  sets them through props (`Attr.value`).
- `Attr.key` keeps a child's view when children are reordered.
- `Attr.id` names an element for `TeaUI.focus "id"`.
- Global keys: `TeaUI.hotKey [ Attr.hotKey "q", Events.onPress Quit ]`.
- Terminal size: `TeaUI.onResize`.
- stdout is the screen: `Debug.log` output is shown after the program exits.
