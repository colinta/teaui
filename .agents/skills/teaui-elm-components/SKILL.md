---
name: teaui-elm-components
description: Add or update @teaui/elm support for a TeaUI component. Use whenever you add a core component, or change an existing component's props, handlers, or rendered output, so that Elm programs can use it too.
---

# Supporting a component in `@teaui/elm`

Every component in the CLI catalog (`packages/cli/lib/examples/catalog.ts`)
must work from Elm, or be listed as unsupported with what to use instead.
`packages/cli/tests/elm-examples.test.ts` fails until one of the two is true.

## How Elm reaches a component

An Elm program returns a tree of nodes after every update. Each node is JSON:

```json
{
  "t": "tui-button",
  "k": "key",
  "id": "id",
  "p": {"title": "+1"},
  "on": ["onClick"],
  "c": []
}
```

The JS host (`packages/elm/lib/host.ts`) diffs the tree against the last
one. It creates views with `createView(type, props)` from
`packages/core/lib/elements.ts`, the element table React uses too, and
updates them with `view.update(allProps)`. For each name in `on`, it passes
a stable function that sends `{path, name, args}` back to Elm.

So a component whose props are all JSON, and whose handlers get JSON
arguments, needs no host code: only an element function in Elm and an
example.

Read `docs/design/elm.md` for the protocol, and `packages/elm/README.md` for
the user-facing API.

## Checklist

1. **Core element table.** Add the `tui-*` name (and the bare name) to
   `createView` in `packages/core/lib/elements.ts`. If plain `view.update(props)`
   is not enough, add a case to `updateView` (`Log` is the example). This one
   table serves React and Elm; don't add cases to the React reconciler.
2. **`update()` applies every prop.** The host sends every prop on every
   update, as React does. A prop that is missing must go back to its default.
   Check that `update()` reads every prop the constructor reads.
   Constructor-only props break both reconcilers. If one can't be
   updated, document `Attr.key` as the workaround (see `TeaUI.picker` and
   `multiple`).
3. **Classify every prop and handler** (next section), and add host code only
   where the table says to.
4. **Elm API**, in `packages/elm/elm/src/`:
   - **Element function:** add it to `TeaUI.elm`, in the `exposing` list, under
     a `@docs` line, with a doc comment that names the attributes and events
     that matter. Leaf views take `List (Attribute msg)`; containers also take
     `List (Node msg)`. Positional child views take a record, like
     `collapsible` and `drawer`.
   - **Props:** add `Attr` helpers in `TeaUI/Attr.elm` for props users will
     set often. Use TeaUI's prop name: `Attr.title` sets `title`. Every prop
     already works through `Attr.string`, `Attr.int`, `Attr.bool` and
     `Attr.json`, so a helper is for convenience and types.
   - **Handlers:** add `Events` helpers in `TeaUI/Events.elm`. A handler
     decodes the JSON array of its arguments (`onArgs name decoder`, or
     `on name decoder` for the first argument). Name helpers for what they
     report (`onSubmitValue`, `onCheck`), not only for the prop.
   - **Exports:** keep `exposing` and `@docs` in step. The compiler checks
     `@docs` only for Elm packages, and this is not one, so check by eye.
   - **Shadowing:** `TeaUI.Attr` has top-level names such as `value`, `text`
     and `style`. Elm rejects shadowing, so don't use those as argument names.
5. **CLI example**, in `packages/cli/lib/examples/samples/elm/Samples/<PascalName>.elm`
   (module `Samples.<PascalName>`, `bar-chart` → `BarChart`):
   - **Match React:** reproduce `samples/<name>.react.tsx` as closely as the
     Elm API allows. Same layout, text, sizes and behaviour; React state
     becomes the model.
   - **Register it:** add it to `ELM_EXAMPLES` in
     `packages/cli/lib/examples/elm.ts`. Its `width`/`height` are the
     `WIDTH`/`HEIGHT` in `samples/<name>.ts`. Add `isFocused: true` or
     `tick: ms` if the React capture focuses the screen or advances
     animations.
   - **Rebuild the bundle:** run `pnpm --filter @teaui/cli elm-samples` and
     commit `samples/elm/samples.js`; the CLI runs it without a compiler.
   - **Parity:** the test renders the Elm and React examples and compares
     their plain text. If a difference can't be avoided, add the component
     to `OUTPUT_DIFFERS` in `packages/cli/tests/elm-examples.test.ts` with
     the reason.
   - **Unsupported:** if the component can't be supported, add it to
     `ELM_UNSUPPORTED` in `elm.ts`, with what to use instead.
6. **Tests:**
   - **Host:** add tests in `packages/elm/tests/`. Use `host.test.ts` for
     events and controlled props, and `adapters.test.ts` for adapters.
     `mountHost()` in `tests/harness.ts` renders a hand-written tree; drive
     it with `h.t.sendKey`/`sendMouse` and read `h.sent`.
   - **Contract fixture:** add the element to
     `packages/elm/fixtures/src/Fixtures.elm`, then run
     `pnpm --filter @teaui/elm fixtures`. The host renders every fixture in
     `tests/contract.test.ts`, which keeps the Elm encoder and the host in
     agreement.
   - **Elm-side logic:** if you add any, test it in
     `packages/elm/elm/tests/` (`pnpm --filter @teaui/elm test:elm`).
7. **Docs:** add what Elm can't do to "Limitations" in
   `packages/elm/README.md` (mirrored in `apps/docs/docs/elm.mdx`).

## Classifying props and handlers

| What the core component takes                                                                          | What Elm sends                                                                                                 | Host work                                                                                                                               |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| JSON: strings, numbers, booleans, enums, arrays, plain objects                                         | the same JSON                                                                                                  | none                                                                                                                                    |
| `Style`, `Date`, `Point`, `Size`, an alignment point or coordinate                                     | a tagged value, `{"$teaui": "style", …}` (see `Attr.style`, `Attr.date`, `Attr.offset`, `Attr.alignmentPoint`) | none for these; a new kind of object needs a tag in `decodeValue` in `packages/elm/lib/values.ts`, and an encoder in `Attr`             |
| A `Color`                                                                                              | `Style.encodeColor`                                                                                            | none                                                                                                                                    |
| A child view in a prop (`collapsed`, `content`, `titleView`)                                           | children, in a fixed order                                                                                     | none if the container takes them as children; otherwise an adapter with `setChildren` (`elm-tree`)                                      |
| A callback `on*` with JSON arguments                                                                   | a name in `on`                                                                                                 | none. The host converts the arguments with `toJSONSafe`: Dates become ms, Sets arrays, Points and Sizes records, class instances `null` |
| A callback that reports a prop the view changed itself (`value`/`onChange`)                            | a name in `on`                                                                                                 | an entry in `packages/elm/lib/controlled.ts`, so that a render computed before Elm saw the change doesn't undo it                       |
| A callback whose arguments are not data (a view, a `System`)                                           | nothing useful                                                                                                 | decide what the arguments mean, and adapt them                                                                                          |
| A function that returns data or views (`format`, `renderItem`, `draw`, `extract`, `yLabels`, `filter`) | data that replaces the function                                                                                | an adapter in `packages/elm/lib/adapters.ts` that builds the function from the data                                                     |

### Adapters

An adapter (`Adapter` in `packages/elm/lib/adapters.ts`) has
`create(props, children)` and `update(view, props, children)`. It can also
have `setChildren(view, children)` when it places the children itself.

- **New elements:** register the adapter as `elm-<name>` and point the Elm
  element function at that name (`elm-table`, `elm-list`, `elm-canvas`).
- **Extra props:** register it under the `tui-*` name instead when it only
  adds a data prop to the core element. Examples: `tui-input` with
  `formatStyle`, `tui-plot` with `yLabelFormat`, `tui-grid` with `columns`.
- **Updates that depend on children:** list the element in
  `UPDATE_ON_CHILDREN` in `host.ts` when its props are derived from its
  children, like the list's data, one index per child.

## Things the host already handles

- **Props that need children:** a new view is updated once more after its
  children are added. A `Page`'s `activeIndex`, for example, needs its
  sections first.
- **Control characters:** plain strings are stripped of them, so only styled
  spans (`TeaUI.styledText`) can produce SGR.
- **Focus and measure:** `Attr.id` names a view for `TeaUI.focus` and
  `TeaUI.Effect.measure`. `Attr.key` keeps a view (and its state) when
  siblings move.

## Changing the wire format

If you change the shape of the JSON itself (node fields, messages), bump
`PROTOCOL_VERSION` in `packages/elm/lib/protocol.ts` and `version` in
`packages/elm/elm/src/TeaUI/Internal/Protocol.elm` together, and regenerate
the fixtures. A new prop or element is not a wire format change.

## Running the checks

The tests that compile Elm are skipped, with a warning, when `elm` doesn't
run. So run the suite with a working compiler before committing Elm changes.
The compiler is found as `$ELM`, `elm` on the PATH, or the npm `elm`
package. If the npm binary is blocked (Santa), use Nix:

```bash
nix shell nixpkgs#elmPackages.elm nixpkgs#elmPackages.elm-test nixpkgs#elmPackages.elm-format
```

Then run:

```bash
pnpm --filter @teaui/core build && pnpm --filter @teaui/elm build
pnpm --filter @teaui/cli elm-samples          # after changing Elm examples
pnpm --filter @teaui/elm fixtures             # after changing Fixtures.elm or the encoder
pnpm --filter @teaui/elm format:elm && pnpm --filter @teaui/elm check:elm
pnpm --filter @teaui/elm test:elm             # elm-test
pnpm format && pnpm check && pnpm test        # with elm working: nothing skipped
```

While writing an Elm example, render it alone and compare it with React:

```bash
cd packages/cli
node scripts/try-elm-sample.mjs Button 24 3 --keys c
node .dist/bin.js example button --react
```

`try-elm-sample.mjs` needs `@teaui/elm` built. Its screen is unfocused, so
`--keys` reaches hot keys but not views that need focus. Set
`ELM_SAMPLES_DIR` to compile from a scratch copy of
`lib/examples/samples/elm/`.
