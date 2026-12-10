---
name: teaui
description: Build fullscreen terminal UIs (TUIs) in TypeScript using the TeaUI (@teaui/core + @teaui/react) framework. Use when writing curses-style, full-screen terminal apps with React JSX — layout (Stack/Box/ZStack/Scrollable), inputs (Button/Input/Checkbox/Slider/Dropdown), navigation (Tabs/Accordion/Page/Drawer), data (Table/Tree/ScrollableList/Canvas), styling (Style/Palette/colors/borders), keyboard/mouse handling, and the run() harness. Covers setup, the full component catalog with code snippets, and a getting-started template.
---

# TeaUI — React-compatible terminal UI framework

Before creating an app, read https://colinta.github.io/teaui/AGENTS.md for current application instructions. Use `teaui example <component> --react` to verify props and examples.

TeaUI is a curses-style **fullscreen** terminal UI framework for TypeScript. You build the UI with React JSX (`@teaui/react`) on top of a core OOP view library (`@teaui/core`). It handles rendering to a terminal buffer, raw-mode input, mouse events, focus management, and layout.

- Repo: https://github.com/colinta/teaui
- Docs: https://colinta.github.io/teaui/
- Packages: `@teaui/core` (views + rendering), `@teaui/react` (JSX/reconciler), `@teaui/cli` (scaffolding), `@teaui/code` (syntax-highlighted code viewer)

> TeaUI is for **fullscreen** apps (a single screen you take over and redraw). If you want a "streaming"/scrolling log-style TUI, use Ink instead. This skill assumes the **React API** (recommended). A parallel OOP core API exists — snippets are included in `<details>` where useful.

## Layout defaults

- Avoid gaps between components unless explicitly requested; terminal space is very limited. Use `gap={0}` by default.
- Use borders sparingly. Prefer single-line separators or background colours to differentiate elements.

## Installation & setup

### Scaffold a new app (easiest)

```bash
pnpm install @teaui/cli
teaui create my-app --framework react   # -f react
# or:  npx @teaui/cli create my-app -f react
```

### Manual install into an existing project

```bash
pnpm install @teaui/core @teaui/react react @types/react
```

`tsconfig.json` needs JSX + ESM-friendly settings:

```json
{
  "include": ["./"],
  "exclude": [".dist/"],
  "compilerOptions": {
    "target": "esnext",
    "module": "commonjs",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": ".dist",
    "jsx": "react"
  }
}
```

Run it (either compile with `tsc` then `node .dist/index.js`, or run directly):

```bash
npx tsx index.tsx      # run TS directly
# or
pnpm tsc && node .dist/index.js
```

Press **Ctrl-C** to exit (configurable).

## Getting started template / harness

A minimal but complete app. See [harness.tsx](harness.tsx) for a fuller runnable example that wires up state, hotkeys, inputs, and a legend.

```tsx
import React, {useState} from 'react'
import {interceptConsoleLog} from '@teaui/core'
import {Box, Button, Input, Stack, Text, run} from '@teaui/react'

// Recommended: while in fullscreen mode you don't want console.log clobbering
// the screen. This buffers logs and flushes them to stdout on exit (Ctrl-C).
interceptConsoleLog()

function App() {
  const [name, setName] = useState('')
  const [greeted, setGreeted] = useState(false)

  return (
    <Box border="rounded" padding={1}>
      <Stack.down gap={1}>
        <Text>What is your name?</Text>
        <Input value={name} placeholder="type here…" onChange={setName} />
        <Button onClick={() => setGreeted(true)}>[ Greet ]</Button>
        {greeted && <Text>Hello, {name || 'stranger'}!</Text>}
      </Stack.down>
    </Box>
  )
}

run(<App />)
```

### The `run()` entry point

```ts
run(<App />): Promise<[Screen, Window, ReactNode, unmount: () => void]>
run(<App />, options)   // options: Partial<ScreenOptions>
```

`run()` wraps your component in a root `Window`, initializes the terminal in raw mode (mouse + resize + focus events), starts the render loop, and returns an `unmount()` fn. You rarely need the return values.

## Core concepts

### Layout

Every element reports a **natural size** given the space its parent offers.

- `Stack` arranges children in a line (`down`/`up`/`right`/`left`).
- `Box` adds a border + padding.
- `Space` / `flex` fill or distribute leftover space.
- `ZStack` overlays children; `At` anchors them to an edge/corner.

### Common view props

Almost every component accepts these (from the base `View`):

| Prop                                          | Type                                                                         | Notes                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------- |
| `width` / `height`                            | `number \| 'fill' \| 'shrink' \| 'natural'`                                  | Fixed or dynamic dimension                      |
| `minWidth`/`maxWidth`/`minHeight`/`maxHeight` | `number`                                                                     | Clamp size                                      |
| `padding`                                     | `number \| {top,right,bottom,left}`                                          | Also `paddingTop`, etc.                         |
| `flex`                                        | `number \| 'natural' \| \`flex${n}\``                                        | Grow factor inside a `Stack`                    |
| `pin`                                         | `'horizontal' \| 'vertical'`                                                 | Don't scroll in that axis (inside `Scrollable`) |
| `background`                                  | `Color`                                                                      | Fill background                                 |
| `purpose`                                     | `'primary' \| 'secondary' \| 'proceed' \| 'cancel' \| 'selected' \| 'plain'` | Palette intent (inherited from parent)          |
| `isVisible`                                   | `boolean`                                                                    | Hide without unmounting                         |

```tsx
<Stack.right gap={1}>
  <Box flex={1}>left grows</Box>
  <Box width={20}>fixed 20 cols</Box>
</Stack.right>
```

### Focus & input

Interactive components (`Button`, `Input`, `Checkbox`, `Slider`, `Dropdown`, …) join focus management. **Tab** cycles focus; the focused view receives key events. Mouse clicks/hover are automatic.

### Events

- `onClick` — Button (click or Enter when focused)
- `onChange` — Input, Checkbox, Toggle, Slider, ToggleGroup, Calendar
- `onSubmit` — Input (Enter)
- `onSelect` / `onSelectionChange` — Table, ScrollableList, Dropdown
- `onPress` — HotKey, Breadcrumb items

> Callbacks are compared by reference — un-memoized closures re-render on every commit. Use `useCallback` for hot paths.

### Styling

Colors/decoration come from a `Style` object or inline `<Style>`; borders and layout are per-component props; `purpose` selects a shared `Palette`. See [Styling](#styling) below.

---

## Component catalog

Import everything from `@teaui/react`. String children are auto-wrapped in `Text`.

### Layout & containers

#### `Stack` — the primary layout component

Arranges children in a line. Shortcuts: `Stack.down` (default), `.up`, `.right`, `.left`.

```tsx
<Stack.down gap={1}>
  <Text>Row one</Text>
  <Text>Row two</Text>
</Stack.down>
```

Props: `direction` (`'up'|'down'|'left'|'right'`), `gap`, `fill` (default `true`).

#### `Box` — bordered/padded container

```tsx
<Box border="rounded" padding={1} highlight>
  <Text>Boxed content</Text>
</Box>
```

Props: `border` (`'none'|'single'|'bold'|'double'|'rounded'|'dotted'` or custom `BorderChars` tuple), `highlight`, `padding`, `title` (heading).

#### `ZStack` — overlay children

```tsx
<ZStack location="center">
  <Box flex={1} />
  <Text>Centered on top</Text>
</ZStack>
```

Props: `location` (`'top-left'|'top-center'|'top-right'|'left'|'center'|'right'|'bottom-left'|'bottom-center'|'bottom-right'`). Without `location` it sizes to the largest child.

#### `At` — anchor children to a position (use inside a ZStack)

```tsx
<ZStack flex={1}>
  <MainContent />
  <At.topRight>
    <Badge text="beta" />
  </At.topRight>
</ZStack>
```

Static helpers: `At.topLeft/.topCenter/.topRight/.left/.center/.right/.bottomLeft/.bottomCenter/.bottomRight`. Prop form: `location`, `useAvailable`.

#### `Scrollable` — scrollable stack

```tsx
<Scrollable.down flex={1} gap={1} keepAtBottom>
  {rows.map((r, i) => (
    <Text key={i}>{r}</Text>
  ))}
</Scrollable.down>
```

Props: `direction`, `gap`, `scrollable` (`'both'|'horizontal'|'vertical'`), `showScrollbars`, `scrollWidth`, `keepAtBottom`, `contentSize`, `offset`, `onOffsetChange`. Shortcuts `.down/.up/.left/.right`. Use `pin="horizontal"` on children that shouldn't scroll sideways.

#### `Space` — flexible spacer

```tsx
<Stack.right>
  <Text>Left</Text>
  <Space flex={1} />
  <Text>Right</Text>
</Stack.right>
```

Props: `background`, `width`, `height`. Statics: `Space.horizontal(n)`, `Space.vertical(n)`.

#### `Separator` — divider line

```tsx
<Separator.horizontal padding={1} />
<Separator.vertical border="double" />
```

Props: `direction` (required: `'horizontal'|'vertical'`), `padding`, `border` (`'single'|'leading'|'trailing'|'bold'|'dash'|'dash2'|'dash3'|'dash4'|'double'`).

#### `Align` — column-aligned rows (like a mini table)

```tsx
<Align>
  <Align.Row>
    <Text>Actors</Text>
    <Text>Keanu Reeves</Text>
  </Align.Row>
  <Align.Row>
    <Text>Released</Text>
    <Text>1991</Text>
  </Align.Row>
</Align>
```

Props: `direction`, `separator`, `separatorStyle`. Direction shortcuts: `Align.down/.up/.right/.left/.column`. `Align.Row`/`Align.Column` group aligned cells.

#### `Geometry` — measure available size

```tsx
<Geometry onLayout={size => setVisible(size.height)}>
  {items.slice(0, visible).map((it, i) => (
    <Text key={i}>{it}</Text>
  ))}
</Geometry>
```

Props: `onLayout: (size: {width, height}) => void`. Fires on resize. Great for responsive layout & virtualization.

#### `Pane` — split-pane (index/detail) layout

```tsx
<Pane border>
  <Stack.down>
    <Text>Sidebar</Text>
  </Stack.down>
  <Text>Detail view fills the rest</Text>
</Pane>
```

First N-1 children are collapsible browser panes with draggable separators; last child is the detail pane. Props: `border`, `collapsible`.

#### `Window` / `Container`

`Window` is the root, created for you by `run()`. `Container` is the abstract base for all containers (`add`/`removeChild`/`removeAllChildren` in the core API — the reconciler manages this for you in React).

### Text & headings

#### `Text` — styled text block

```tsx
<Text alignment="center" wrap>
  Some{' '}
  <Style bold foreground="cyan">
    styled
  </Style>{' '}
  text.
</Text>
```

Props: `text`, `lines`, `alignment` (`'left'|'center'|'right'`), `wrap`, `font`, `style`. Plain string children work too.

#### `Style` — inline styling only

```tsx
<Text>
  normal{' '}
  <Style italic underline foreground="yellow">
    emphasis
  </Style>
</Text>
```

Inline style props: `bold`, `dim`, `italic`, `underline`, `inverse`, `strikeout`, `foreground`, `background`. (No `wrap`/`alignment`/`font` — that's `Text`.)

#### `Br` — line break inside text

```tsx
<Text>
  line one
  <Br />
  line two
</Text>
```

#### `H1`–`H6` — headings with underline decoration

```tsx
<H1>Title</H1>
<H3 text="Subsection" />
```

`H1`=bold+double border, `H2`=bold+bold border, `H3`=bold+single, `H4`=single, `H5`=dim+single, `H6`=dim+none. Base `Header` props: `text`, `border`, `font`, `bold`, `dim`.

#### `Digits` — big block-character text

```tsx
<Digits text="12:00" bold />
```

Props: `text` (`string|number`), `style`, `bold`. Supports A–Z, 0–9, punctuation.

#### `CollapsibleText` — truncates to one line, click to expand

```tsx
<CollapsibleText text={longString} />
```

Props: `text`, `style`.

### Inputs & interactive

#### `Button`

```tsx
<Button title="Save" hotKey="C-s" onClick={handleSave} />
<Button onClick={handleOk}>[ OK ]</Button>
```

Props: `title` (or children), `onClick`, `align`, `border` (`'default'|'arrows'|'none'`), `hotKey`.

#### `Input` — text field (selection, word-motion, clipboard, multiline)

```tsx
<Input
  value={text}
  placeholder="search…"
  onChange={setText}
  onSubmit={runSearch}
/>
```

Props: `value`, `placeholder`, `onChange`, `onSubmit`, `wrap`, `multiline`, `font`.

#### `Checkbox`

```tsx
<Checkbox title="Enable feature" value={on} onChange={setOn} hotKey="C-e" />
```

Props: `title`, `value`, `onChange`, `hotKey`.

#### `Toggle` — iOS-style switch

```tsx
<Toggle value={on} onChange={setOn} />
<Toggle height={1} value={on} onChange={setOn} />  {/* compact */}
```

Props: `value`, `onChange`. Natural size 6×2; supports `height={1}`.

#### `ToggleGroup` — segmented toggles (single or multiple)

```tsx
<ToggleGroup
  titles={['Left', 'Center', 'Right']}
  selected={[selectedIndex]}
  onChange={(changed, selected) => setSelectedIndex(changed)}
/>
```

Props: `titles`, `selected` (`number[]`), `onChange(changed, selected)`, `multiple`, `direction`, `padding`.

#### `Slider` — draggable range

```tsx
<Slider.horizontal
  range={[0, 100]}
  value={v}
  step={1}
  buttons
  border
  onChange={setV}
/>
```

Props: `direction`, `range` (`[min,max]`), `value`, `step` (required if `buttons`), `border`, `buttons`, `onChange`. Shortcuts `.horizontal/.vertical`.

#### `Dropdown<T>` — popup selector (single/multiple)

```tsx
<Dropdown
  title="Color"
  choices={[
    ['Red', 'red'],
    ['Green', 'green'],
    ['Blue', 'blue'],
  ]}
  selected={color}
  onSelect={setColor}
/>
```

Props: `title`, `choices` (`[label, value][]`), `selected`, `onSelect`, `multiple` (with `multiple`, `selected` is `T[]` and `onSelect` gets `T[]`).

#### `Picker<T>` — always-visible list selector

```tsx
<Picker
  choices={[
    ['Patch', 'patch'],
    ['Minor', 'minor'],
    ['Major', 'major'],
  ]}
  onSubmit={setRelease}
/>
```

Props: `choices` (`[label, value][]`), `selected`, `onSubmit`, `multiple` (Space/click toggles, Enter submits `T[]`), `filterable` (type to filter; otherwise typing jumps to a matching choice), `filter`, `wrapAround` (default `true`). One cursor follows up/down and the mouse; Enter or a click submits. Good for inline CLIs (`display: {mode: 'inline', height: 'natural'}`).

#### `Calendar` — month grid date picker

```tsx
<Calendar
  date={date}
  selection="single"
  firstDayOfWeek={1}
  onChange={(d1, d2) => setDate(d1)}
/>
```

Props: `date`, `visibleDate`, `onChangeVisible`, `onChange(d1, d2)`, `selection` (`'single'|'range'`), `firstDayOfWeek` (`0`=Sun, `1`=Mon).

### Navigation & disclosure

#### `Tabs`

```tsx
<Tabs border selected={tab}>
  <Tabs.Section title="First">
    <Text>Tab one</Text>
  </Tabs.Section>
  <Tabs.Section title="Second">
    <Text>Tab two</Text>
  </Tabs.Section>
</Tabs>
```

Props: `border`, `selected`. Ref API: `tabs.select(i)`, `tabs.update({selected})`. `Tabs.Section`: `title`, children.

#### `Accordion`

```tsx
<Accordion multiple>
  <Accordion.Section title="Details" isOpen>
    <Text>Expanded content</Text>
  </Accordion.Section>
  <Accordion.Section title="More">
    <Text>Click to expand</Text>
  </Accordion.Section>
</Accordion>
```

Props: `multiple` (allow >1 open). `Accordion.Section`: `title`, `isOpen`.

#### `Page` — one full section at a time, with dot indicators

```tsx
<Page activeIndex={page} onChange={setPage}>
  <Page.Section title="Intro">
    <Text>Page 1</Text>
  </Page.Section>
  <Page.Section title="Setup">
    <Text>Page 2</Text>
  </Page.Section>
</Page>
```

Props: `activeIndex`, `onChange`. `Page.Section`: `title`. Nav: PageUp/PageDown/Home/End, click/scroll dots.

#### `Collapsible` — swap between collapsed/expanded views

```tsx
<Collapsible
  isCollapsed={collapsed}
  collapsed={<Button onClick={() => setCollapsed(false)}>Show more</Button>}
  expanded={<Text>Full content</Text>}
/>
```

Props: `isCollapsed`, `showCollapsed`, `collapsed`, `expanded`.

#### `Drawer` — slide-out panel from an edge

```tsx
<Drawer.left
  isOpen={open}
  onToggle={setOpen}
  hotKey="C-b"
  drawer={
    <Stack.down>
      <Text>Sidebar</Text>
    </Stack.down>
  }
  content={<Text>Main content</Text>}
/>
```

Props: `location` (`'left'|'right'|'top'|'bottom'`), `isOpen`, `onToggle`, `drawer`, `content`, `hotKey`. Shortcuts `.top/.right/.bottom/.left`.

#### `Breadcrumb` — powerline-style trail

```tsx
<Breadcrumb
  items={path.map((name, i) => ({
    title: name,
    onPress:
      i < path.length - 1 ? () => setPath(path.slice(0, i + 1)) : undefined,
  }))}
/>
```

Props: `items` (`{title, onPress?}[]`), `isActive`, `palette` (`{fg, bg, fgHover?, bgHover?}[]`, cycles per item).

#### `Tree<T>` — expandable hierarchy

```tsx
<Tree
  title="Project"
  data={nodes}
  getChildren={n => n.children}
  render={n => <Text>{n.name}</Text>}
/>
```

Props: `title`, `data`, `render`, `getChildren`.

### Data display

#### `Table<T>` — sortable, navigable, selectable rows

```tsx
<Table
  data={people}
  columns={[
    {key: 'name', title: 'Name', sortable: true},
    {key: 'age', title: 'Age', width: 6, align: 'right'},
  ]}
  format={(key, row) => String(row[key])}
  onSelect={(row, i) => console.info('picked', row.name)}
/>
```

Props: `data`, `columns` (`{key, title, width?, align?, sortable?}`), `format`, `renderItem` (virtualized JSX rows), `selectedIndex`, `onSelect`, `onSort`, `sortKey`, `sortDirection`, `showRowNumbers`, `isSelectable`, `showSelected`, `onSelectionChange`. Keys: ↑/↓ move, Enter selects, Space toggles (when selectable).

#### `ScrollableList<T>` — virtualized list (only renders visible rows)

```tsx
<ScrollableList
  data={items}
  renderItem={(item, i) => <Text>{item.name}</Text>}
  onSelect={item => console.info('selected', item)}
/>
```

Props: `data`, `renderItem`, `filter`, `rowHeight`, `selectedIndex`, `onSelect`, `onHighlight`, `isSelectable`, `showSelected`, `onSelectionChange`.

#### `Canvas` — pixel drawing via Braille (2×4 px per cell)

```tsx
<Canvas
  draw={c => {
    c.rect(0, 0, c.pixelWidth, c.pixelHeight)
    c.fillCircle(c.pixelWidth / 2, c.pixelHeight / 2, 10)
    c.line(0, 0, c.pixelWidth - 1, c.pixelHeight - 1)
  }}
/>
```

Prop: `draw(canvas)`. Canvas methods: `set/unset/toggle/isSet`, `clear`, `line`, `rect`, `fillRect`, `circle`, `fillCircle`; properties `pixelWidth`, `pixelHeight`. All coords are in pixel space.

#### Charts — `Plot` + `LineChart` / `BarChart` (core API only)

Charts currently only exist in the core API (no React wrapper yet). Build a `Plot`, add chart(s), and embed the plot instance.

```ts
import {Plot, LineChart, BarChart} from '@teaui/core'

const data = [
  {month: 'Jan', sales: 120},
  {month: 'Feb', sales: 200},
]
const plot = new Plot({title: 'Monthly Sales'})
plot.add(
  new LineChart(data, {
    extract: (row, i) => [i, row.sales],
    xLabels: row => row.month,
    yLabels: v => `$${v}`,
  }),
)
// BarChart(data, {extract: row => row.sales, xLabels, barWidth, gap, style})
```

`Plot` props: `title`, `xAxisLabels`, `yAxisLabels`, `showAxes`.

### Feedback & status

#### `Progress` — progress bar

```tsx
<Progress value={65} max={100} showPercent location="center" purpose="green" />
```

Props: `direction`, `min`, `max`, `value`, `showPercent`, `location` (`'left'|'center'|'right'`).

#### `Spinner`

```tsx
<Spinner isAnimating={loading} />
```

Prop: `isAnimating`. 1×1 cell braille animation.

#### `Alert` — modal dialog (dimmed background)

```tsx
<Alert
  title="Delete?"
  purpose="cancel"
  visible={showAlert}
  onDismiss={() => setShowAlert(false)}
>
  <Text>This cannot be undone.</Text>
  <Button onClick={confirmDelete}>Confirm</Button>
</Alert>
```

Props: `title`, `purpose`, `direction`, `visible`, `onDismiss`, `dim`, `dismissOnEsc`, `dismissOnClick`.

#### `Callout` — inline notification banner

```tsx
<Callout title="Heads up" purpose="secondary">
  <Text>Inline, non-modal message with an accent bar.</Text>
</Callout>
```

Props: `title`, `purpose`, `direction`.

#### `Modal` — raw modal overlay

Lower-level than `Alert`. Props: `dim`, `dimStyle`, `dismissOnClick`, `dismissOnEsc`, `onDismiss`. (Presented via `viewport.requestModal()` in the core API; `Dropdown`/`Alert` use it internally.)

#### `Badge` — compact inline label

```tsx
<Badge text="new" purpose="primary" />
```

Props: `text`, `purpose`.

#### `Logo` — animated TeaUI mug logo

```tsx
<Logo isAnimating />
```

Props: `isAnimating`, `seed`.

#### `ConsoleLog` — display intercepted console output

```tsx
import {interceptConsoleLog} from '@teaui/core'
import {Stack, ConsoleLog, Button, run} from '@teaui/react'

interceptConsoleLog()
function App() {
  return (
    <Stack.down>
      <Button onClick={() => console.info('Hello!')}>Log Message</Button>
      <ConsoleLog height={10} />
    </Stack.down>
  )
}
run(<App />)
```

Shows intercepted `console.info/warn/error` in a scrollable list (red/yellow/white by level). Accepts common view props only.

### Keyboard, mouse & help

#### `HotKey` — global keyboard shortcut (non-visual)

```tsx
<HotKey hotKey="C-q" label="Quit" onPress={() => process.exit(0)} />
```

Props: `hotKey`, `label` (shown by `AutoLegend`), `onPress(event)`. `hotKey` is a string like `"C-q"` (Ctrl), `"C-S-x"` (Ctrl+Shift), `"escape"`, or an object `{char, ctrl?, alt?, gui?, shift?}`.

#### `Keyboard` — fallback key handler wrapping children

```tsx
<Keyboard
  onKey={e => {
    if (e.name === 'q') quit()
  }}
>
  <MainView />
</Keyboard>
```

Props: `onKey(event)`, children.

#### `Mouse` — fallback mouse handler wrapping children

```tsx
import {isMouseClicked} from '@teaui/core'
;<Mouse
  mouse="mouse.button.left"
  onMouse={e => {
    if (isMouseClicked(e)) select()
  }}
>
  <Row />
</Mouse>
```

Props: `mouse`, `onMouse(event)`, children. Helpers from core: `isMouseClicked`, `isMouseEnter`, `isMouseExit`, `isMouseDragging`, `isMouseWheel`, `isMouseMove`, etc.

#### `Legend` / `AutoLegend` — shortcut help bar

```tsx
<Legend items={[{key: 'q', label: 'Quit'}, {key: ['ctrl', 'S'], label: 'Save'}]} />
<AutoLegend />   {/* reflects focused view + labeled HotKeys automatically */}
```

`Legend` props: `items` (`{key: string|string[], label}[]`), `separator`. Named keys map to sigils: `'enter'`→⤦, `'up'`→↑, `'escape'`→␛, `'ctrl'`→⌃, `'shift'`→⇧, `'space'`→␣, etc.

---

## Styling

> ⚠️ **`Style` name collision:** `@teaui/react` exports `Style` as the inline **component** (`<Style>`), while `@teaui/core` exports `Style` as the style **class** (`new Style(...)`). If you need both in one file, alias the core one: `import {Style as CoreStyle} from '@teaui/core'`.

#### Inline `<Style>` component (React)

For most React styling, use the `<Style>` component from `@teaui/react` with inline props — no `Style` object needed:

```tsx
import {Text, Style} from '@teaui/react'
;<Text>
  plain{' '}
  <Style bold foreground="yellow">
    bold yellow
  </Style>
</Text>
```

Inline props: `foreground`, `background`, `bold`, `dim`, `italic`, `underline`, `inverse`, `strikeout`.

#### `Style` object / class (core)

When a prop wants a reusable `Style` instance (e.g. `Text`'s `style` prop, `Separator`'s `separatorStyle`), construct one from `@teaui/core`:

```tsx
import {Style as CoreStyle} from '@teaui/core'
import {Text} from '@teaui/react'

const highlight = new CoreStyle({foreground: 'cyan', background: 'black', bold: true, underline: true})

<Text style={highlight}>Important!</Text>
```

Properties: `foreground`, `background`, `bold`, `dim`, `italic`, `underline`, `inverse`, `strikeout`.

### Colors

- **Named (16)**: `'black'`, `'red'`, `'green'`, `'yellow'`, `'blue'`, `'magenta'`, `'cyan'`, `'white'`, `'gray'`/`'grey'`, plus `'brightRed'` … `'brightWhite'`.
- **256-color**: a number `0–255` → `foreground: 196`.
- **RGB truecolor**: `[r, g, b]` tuple or `'#rrggbb'` → `foreground: [255,128,0]`, `background: '#303030'`.

### Borders

`'single'` ┌─┐, `'bold'` ┏━┓, `'double'` ╔═╗, `'rounded'` ╭─╮, `'dotted'` ┌┈┐. Custom tuple: `border={['─','│','┌','┐','└','┘']}`.

### `purpose` / Palettes

Set `purpose` on any view to pick a shared palette (`textColor`, `highlightColor`, `controlBackgroundColor`, …). Children inherit it if unset.

- `plain` (default, muted) · `primary`/`blue` · `secondary`/`orange` · `proceed`/`green` · `cancel`/`red` · `selected`

```tsx
<Button purpose="proceed">Confirm</Button>
<Button purpose="cancel">Delete</Button>
<Callout purpose="primary"><Text>Info</Text></Callout>
```

---

## Tips & gotchas

- **Always call `interceptConsoleLog()` before `run()`** — otherwise `console.log`/`console.info` writes wherever the cursor happens to be and corrupts the screen. Logs are buffered and flushed on exit, or view them live with `<ConsoleLog />`.
- **TeaUI is fullscreen** — it takes over the terminal and redraws. Exit with **Ctrl-C**. It's not for incremental/scrolling output (use Ink for that).
- **Memoize callbacks** passed as props (`useCallback`) — the reconciler compares props by reference, and a new closure each render triggers an update.
- **`flex` only matters inside a `Stack`** — use it to distribute leftover space; `width`/`height` set fixed or `'fill'`/`'shrink'`/`'natural'` dimensions.
- **Tab moves focus**; only interactive views take focus. Provide `hotKey`s + an `AutoLegend`/`Legend` so users can discover shortcuts.
- **Strings are Text** — bare string children inside layout components are auto-wrapped, but wrap them in `<Text>` when you need alignment/wrap/style.
- **React mode uses LegacyRoot (synchronous)** — `setState` from mouse/key callbacks applies immediately, which is what you want for TUI input.
- **Charts have no React wrapper yet** — drop to `@teaui/core` (`Plot`/`LineChart`/`BarChart`).
- **`Style` is exported by both packages** — `<Style>` (component) from `@teaui/react`, `new Style()` (class) from `@teaui/core`. Alias the core one (`Style as CoreStyle`) if you import both.
- **Two APIs**: prefer `@teaui/react` (JSX). The `@teaui/core` OOP API (`Screen.start(view)`, `new Box({...})`, `view.update()`) is available for scripts, custom views, or embedding.
