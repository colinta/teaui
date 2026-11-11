# @teaui/json

`teason` — explore JSON in the terminal as a collapsible tree, and build `jq`
filters by clicking keys.

```bash
torrent workpad show SHLMOB-95 | teason
teason data.json
```

```
jq -r '.sections.note[].id'  esc clear · q quit
▾ {
    "id": "workpad_01M72XJD6JCA8GAB62B5X8V2KN",
    "environment": null,
  ▾ "sections": {
      "plan": [],
    ▾ "note": [
      ▾ {
          "id": "entry_01M72YCCH9VWHX3VN8XNKN7N8H",
```

Renders inline (below your prompt) by default; pass `--fullscreen` to use the
alternate screen. When you quit, the selected `jq` command is printed to stdout,
so it stays in your scrollback (or can be piped: `teason < data.json | pbcopy`).

Array indices become `[]` in the filter, so clicking `id` inside the first note
gives `.sections.note[].id`, and every matching key is highlighted.

## Options

| Option             | Description                                          |
| ------------------ | ---------------------------------------------------- |
| `-d, --depth <n>`  | Collapse objects/arrays at depth `n` and deeper      |
| `-f, --fullscreen` | Use the alternate screen instead of rendering inline |
| `-h, --help`       | Show help                                            |

## Controls

| Input             | Action                                |
| ----------------- | ------------------------------------- |
| click `▾`/`▸`     | fold / unfold                         |
| click a key/value | build a jq filter for that path       |
| wheel             | scroll                                |
| `↑↓` / `j k`      | move the cursor                       |
| `←→` / `h l`      | fold / unfold (or jump to the parent) |
| `space`           | toggle fold                           |
| `enter`           | select the cursor line                |
| `esc`             | clear the filter (or quit)            |
| `q`, `C-c`        | quit                                  |

## Library

The view is exported for use in other TeaUI apps:

```ts
import {Screen} from '@teaui/core'
import {JsonView, jqFilter} from '@teaui/json'

await Screen.start(new JsonView({value: data, depth: 2}), {
  display: {mode: 'inline', height: 'natural'},
})
```
