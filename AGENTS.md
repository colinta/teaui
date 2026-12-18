### Before Committing

**Important: these must pass before committing changes:**

```bash
bun run format && bun run check # format, then verify formatting + lint
bun run test                  # run all tests
```

## Repository Structure

```
packages/
  term/          Zero-dep terminal I/O library (ANSI parsing, SGR, unicode)
  core/          Core view system (View, Container, Screen, components)
  react/         React reconciler + JSX component wrappers
  subprocess/    Embed terminal subprocesses as views
  web/           Run TeaUI in the browser inside wterm
  elm/           Run Elm programs as TeaUI apps (JS host + Elm library in elm/src)
  cli/           CLI entry point

apps/
  react/         React demo app (tabbed showcase)
  demos/         Additional demo apps
  docs/          Docusaurus documentation site
    docs/        MDX documentation pages (components, API, reconciler)
    ARCHITECTURE.md  How the docs site builds and renders screenshots
```

## Key Architecture

### Prefer constants

Don't inline character and style options. Put styles into private methods, put
characters into constants at the bottom.

```ts
  #backgroundStyle(option?: ...): Style {
    return new Style(...)
  }

const LEFT_ARROW = '←';
```

### Core View System (`packages/core/`)

- **`View`** — Base class. Handles sizing (`naturalSize`), rendering (`render`),
  layout props (flex, padding, min/max size), mouse/key events, and screen
  mounting.
- **`ComposedView`** — Extends View with child views it owns: renders and
  mounts them, exposes read-only `children`, but `add`/`removeChild` are
  `protected`. Use it when subviews are an implementation detail (`Slider`).
- **`Container`** — Extends ComposedView, making child management public
  (`add`, `removeChild`, `child`/`children` props). Use it for views that accept
  children from their users.
- **`Screen`** — The runtime. Owns the render loop, mouse/focus/tick managers,
  and the terminal buffer. Processes system events via `trigger()` → dispatch →
  `render()`.
- **`Viewport`** — Passed to `render()`. Provides clipped drawing surface,
  `write()`, `paint()`, `registerMouse()`, `registerFocus()`, etc.
- **`Style`** — Immutable value object for text styles (bold, italic, colors).
  Has `merge()`, `toSGR()`, `fromSGR()`.
- **Components** — `packages/core/lib/components/`: Stack, Box, Input, Tabs,
  Accordion, Drawer, ToggleGroup, etc. Each is a View or Container subclass.

### React Reconcilers (`packages/react/`)

The reconcilers bridge React's virtual DOM to the core view tree. See
[`apps/docs/docs/reconciler.mdx`](apps/docs/docs/reconciler.mdx) for the full
architecture document covering:

- How `createInstance` maps JSX elements to core views
- How `appendChild` handles text nodes with automatic `TextContainer` wrapping
- The text system: `TextLiteral`, `TextContainer`, `TextProvider`, `TextStyle`
- Update propagation and `invalidateText()` / `invalidateNodes()` lifecycle
- Prop comparison via `isSame()` (deep structural equality)

## Build & Test

```bash
bun install
bun run build              # Build/Typecheck all packages
bun run test               # Run all tests
```

## Testing

- Core component tests: `packages/core/tests/`
- React integration tests: `packages/react/tests/`
- Use `testRender(view, {width, height})` from `@teaui/core` for headless
  rendering. It returns a test harness with `t.terminal.textContent()`,
  `t.terminal.styleOf()`, `t.sendMouse()`, `t.sendKey()`, `t.render()`.
- prefer `.toMatchSnapshot()` to test component output. There should be a
  snapshot test to cover all the important permutations of a component's props.

## Common Patterns

### Adding a new core component

1. Create `packages/core/lib/components/MyComponent.ts` extending `View`,
   `ComposedView` (built from subviews), or `Container` (accepts children)
2. Export from `packages/core/lib/components/index.ts`
3. Add it to `createView` in `packages/core/lib/elements.ts`, the element
   table that the React and Elm reconcilers share
4. Add JSX type declarations and wrapper component in
   `packages/react/lib/components.tsx`
5. Add tests in `packages/core/tests/components/`
6. Add the component definition and runnable Core/React CLI samples in
   `packages/cli/lib/examples/samples/` and register the component in
   `packages/cli/lib/examples.ts`. React samples use TSX and JSX, not
   `createElement`.
7. Add `@teaui/elm` support: the Elm element, attributes, events, and Elm CLI
   example. Follow the `teaui-elm-components` skill
   (`.agents/skills/teaui-elm-components/SKILL.md`).

Whenever an existing component's props, behavior, or rendered output changes,
update its CLI examples (Core, React, and Elm) at the same time. Keep the prop metadata (including Core,
React, or shared availability), runnable snippets, render implementation, and
CLI example tests in sync with the component.

### Component implementation rules

- Container `render()`: if `viewport.contentSize.isEmpty`, skip sizing/layout and call `super.render(viewport)` so children can register hotkeys/focus.
- View `render()`: register required events (focus, hotkeys, etc.) first, then early-exit when `viewport.contentSize.isEmpty`.
- Props: `update(props)` supports React reconciliation, while the Core/OOP API uses property setters that call `invalidateSize()` (see `Tabs.Section.title`).

### Extending the reconcilers from external packages

The React reconciler exposes `registerElement(type, factory)` so
that external packages can add custom JSX element types without modifying
the reconciler source.

**Pattern** (used by `@teaui/subprocess`):

1. Create a core `View` subclass in your package (e.g. `Subprocess`)
2. Create `lib/react.tsx` that:
   - Calls `registerElement('tui-myview', props => new MyView(props))`
   - Declares the JSX intrinsic element via `declare module 'react'`
   - Exports a wrapper component: `export function MyView(props) { return <tui-myview {...props} /> }`
3. Use **subpath exports** in `package.json` (`"./react"`)
4. Declare `@teaui/react` as **optional peer dependencies**
5. Use separate `tsconfig.react.json` for JSX
   compilation (React uses `"jsx": "react"`)

The registration happens as a side effect of importing the subpath module,
so `import {Subprocess} from '@teaui/subprocess/react'` is all a consumer
needs.

### Debugging rendering

- `testRender()` + `t.terminal.textContent()` to inspect rendered text
- `t.terminal.styleOf('text')` to check if bold/italic/etc are applied
- Core views have `debug` prop — set it to inspect layout

### New packages

When creating a new subpackage, it needs to be published manually before it can
be published using Github actions. This is something the user will need to do.

Make sure the new package follows the conventions of the other packages.

Run `bun run build` so that the typescript files are compiled to .dist/

```bash
npm login
cd packages/<new-package> && bun publish --access public
```

Give these commands to the user to run manually.
