# Core API components

Most components use `new Component(props)`. Common view props: `purpose`, `heading`, `x/y`, `width/height`, `min/max*`, `padding`, `isVisible`, `flex`, `pin`, `debug`. Container components also accept `child?` / `children?`.

## Animation

- `Animation<TView>` — reusable numeric interpolation with `apply`, `duration`, `start`, `end`, `loops`, `easing`, and `paused` options. Durations and elapsed callback time are seconds.
- Attach with `view.addAnimation(animation)` and detach with `view.removeAnimation(animation)`. A shared animation can target multiple views.
- Control with `start()`, `stop()`, and `toggle()`; inspect `current`, `time`, and `isRunning`.

## Styling

- `purpose` — sets default background colours for an intent: `primary`, `secondary`, `proceed`, `cancel`, `selected`, `plain`.
- `Style` — ANSI styling is done with `new Style({...})`: `bold`, `dim`, `italic`, `strikeout`, `underline`, `inverse`, `foreground`, `background`.
- Example:
  ```ts
  new Text({
    text: 'hello world',
    purpose: 'primary',
    style: new Style({bold: true, foreground: 'yellow'}),
  })
  ```

## Components

- `Text` — renders text. Props: `text?` or `lines`, `style?`, `alignment?`, `wrap?`, `font?`.
- `Header` — boxed section heading. Props: `text`, `border`, `font?`, `bold?`, `dim?`.
- `Box` — bordered container. Props: `child?`/`children?`, `border?`, `highlight?`, `title?`.
- `Root` — fill-the-screen root container (as tall as its content in an inline `height: 'natural'` display). Props: `child?`/`children?`, `fill?`.
- `Pane` — split-pane layout. Props: `child?`/`children?`, `border?`, `collapsible?`.
- `Stack` — linear layout. Props: `child?`/`children?`, `direction?`, `fill?`, `gap?`. Helpers: `Stack.down/up/left/right(...)`.
- `ZStack` — overlays children. Props: `child?`/`children?`, `location?`.
- `Scrollable` — scrollable stack. Props: `child?`/`children?`, `direction?`, `gap?`, `scrollable?`, `showScrollbars?`, `keepAtBottom?`, `contentSize?`. Helpers: `Scrollable.down/up/left/right(...)`.
- `Geometry` — reports available size. Props: `child?`/`children?`, `onLayout?`.
- `Modal` — modal overlay. Props: `child?`/`children?`, `dim?`, `dimStyle?`, `dismissOnClick?`, `dismissOnEsc?`, `onDismiss?`.
- `Drawer` — slide-out panel. Props: `content?`, `drawer?`, `child?`/`children?`, `location?`, `isOpen?`, `onToggle?`, `hotKey?`, `title?`.
- `Window` — movable, resizable window with a title bar. Props: `title?`, `titleBar?: View[]`, `child?`/`children?`, `showClose?`/`showMinimize?`/`showMaximize?`, `resizable?`, `movable?`, `isMinimized?`, `isMaximized?`, `x?`/`y?`/`width?`/`height?`, `onClose?`, `onMinimize?`, `onMaximize?`, `onMove?`, `onResize?`, `onActivate?`.
- `Desktop` — manages Window children (placement, z-order, active window; minimized windows are lined up along the bottom, one row each). Props: `layout?: 'floating' | 'tiled' | DesktopLayout` (tiled: ⌥w focus, ⌥m move, ⌥r size modes, then arrows/hjkl; the same key, esc, or enter turns the mode off; ⌥z fullscreen; ⌥t modal/floating), `child?`/`children?`.
- `Accordion` — expandable sections. Props: `child?`/`children?`, `multiple?`. `Accordion.Section`: `title?`, `isOpen?`, `child?`/`children?`.
- `Tabs` — tabbed sections. Props/API: `child?`/`children?`, `border?`, `selected?`, `select(index)`, `update({selected})`. `Tabs.Section`: `title?`, `child?`/`children?`.
- `Page` — animated page/section switcher. Props: `child?`/`children?`, `activeIndex?`, `onChange?`. `Page.Section`: `title?`, `child?`/`children?`.
- `Alert` — notification / modal alert. Props: `child?`/`children?`, `title?`, `purpose?`, `direction?`, `visible?`, `dim?`, `dismissOnEsc?`, `dismissOnClick?`, `onDismiss?`.
- `Callout` — inline notification. Props: `child?`/`children?`, `title?`, `purpose?`, `direction?`.
- `Button` — clickable action. Props: `child?`/`children?`, `title?`, `align?`, `border?`, `hotKey?`, `onClick?`.
- `Checkbox` — boolean toggle. Props: `title?`, `value`, `onChange?`, `hotKey?`.
- `ToggleGroup` — one-or-many segmented toggles. Props: `titles`, `selected`, `multiple?`, `padding?`, `direction?`, `onChange?`.
- `Dropdown<T>` — popup selector. Props: `choices`, `title?`, `multiple?`, `selected?`, `onSelect?`.
- `Picker<T>` — always-visible list selector (keyboard and mouse). Props: `choices`, `multiple?`, `selected?`, `onSubmit?`, `filterable?`, `filter?`, `wrapAround?`.
- `Input` — text input. Props: `value?`, `placeholder?`, `wrap?`, `multiline?`, `font?`, `onChange?`, `onSubmit?`.
- `Slider` — ranged input. Props: `direction?`, `border?`, `buttons?`, `range?`, `value?`, `step?`, `onChange?`. Helpers: `Slider.horizontal/vertical(...)`.
- `Progress` — progress bar. Props: `direction?`, `min?`, `max?`, `value?`, `showPercent?`, `location?`.
- `Spinner` — activity indicator. Props: `isAnimating?`, `style?` (`'dots' | 'bounce' | 'loop' | 'kitt' | 'snake'`).
- `Logo` — animated TeaUI logo. Props: `isAnimating?`, `seed?`.
- `Space` — empty spacer. Props: `background?` (+ usually `width` / `height`). Helpers: `Space.horizontal(...)`, `Space.vertical(...)`.
- `Separator` — divider line. Props: `direction`, `padding?`, `border?`. Helpers: `Separator.horizontal(...)`, `Separator.vertical(...)`.
- `Breadcrumb` — clickable breadcrumb trail. Props: `items`, `isActive?`, `palette?`.
- `Legend` — key legend / shortcut help. Props: `items`.
- `HotKey` — catches a specific shortcut around children. Props: `child?`/`children?`, `hotKey`, `onPress?`.
- `Keyboard` — fallback key handler. Props: `child?`/`children?`, `onKey?`.
- `Mouse` — fallback mouse handler. Props: `child?`/`children?`, `mouse?`, `onMouse?`.
- `Calendar` — date picker. Props: `date?`, `visibleDate?`, `onChangeVisible?`, `onChange?`, `selection?`, `firstDayOfWeek?`, `now?`.
- `Tree<T>` — expandable tree. Props: `titleView`, `data`, `render`, `getChildren?`.
- `ScrollableList<T>` — virtualized list. Props: `data`, `renderItem?`, `filter?`, `showScrollbars?`, `keepAtBottom?`.
- `Table<T>` — sortable/selectable table. Props: `data`, `columns`, `format`, `selectedIndex?`, `onSelect?`, `onSort?`, `sortKey?`, `sortDirection?`, `showRowNumbers?`, `isSelectable?`, `showSelected?`, `onSelectionChange?`.
- `Canvas` — pixel-style drawing surface. Props: `draw?`.
- `Digits` — big segmented text / numbers. Props: `text`, `style?`, `bold?`.
- `Collapsible` — toggles between collapsed/expanded views. Props: `collapsed?`, `expanded?`, `isCollapsed?`, `showCollapsed?`.
- `CollapsibleText` — expandable multi-line text. Props: `text`, `style?`.
- `Log` — log viewer container. Props: common view props only.
- `ConsoleLog` — live console/log output view. Props: common view props only.
- `Plot` — chart host; add/remove `Chart` instances. Props: `title?`, `xAxisLabels?`, `yAxisLabels?`, `yLabels?`, `showAxes?`.
- `Chart<T>` — abstract plot series base. Constructor: `new Subclass(data, {style?, ...viewProps})`.
- `LineChart<T>` — line series for `Plot`. Constructor: `new LineChart(data, {extract, xLabels?, style?, ...viewProps})`.
- `BarChart<T>` — bar series for `Plot`. Constructor: `new BarChart(data, {extract, xLabels?, barWidth?, style?, ...viewProps})`; `extract(row)` returns `[x, y]`.
- `TrackMouse` — utility wrapper that shows mouse coordinates around content. Props: `content`.
