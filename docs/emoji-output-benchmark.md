# Emoji output benchmark

## Fix

Terminal emulators can disagree about an emoji's cursor advance even when its
visible glyph spans two cells. Both the core render buffer and the low-level
terminal buffer now:

1. Apply the current cell's style.
2. Pre-clear the two-cell footprint with two spaces, then return to its column.
3. Draw the glyph at its allocated position.
4. Re-anchor at the next dirty glyph's column only if more text is emitted.

Pre-clearing must happen **before** the glyph: clearing afterward can erase its
visual overhang. Bounds checks prevent writes outside the right edge. Unchanged
cells still produce no output.

The shared predicate is now `hasUncertainWidth`, using Extended_Pictographic
and Regional_Indicator Unicode properties, with a fast path for ASCII.
`isAnnoyingWidth` remains as a deprecated public alias.

## Workload and method

`apps/demos/emoji-screensaver.ts` runs as a real TeaUI app at 30 FPS, or as an
unpaced benchmark. Its deterministic four-column tiles alternate existing
ASCII text with pie, tools (VS16), wave, tree, family (ZWJ), and flag emoji.
Dense mode changes the entire screen, including colors. Sparse mode moves
emoji across a stable background. Dense ASCII is the control.

Benchmark dimensions: 160 × 48. Each of seven samples starts a fresh Screen,
warms up for 100 frames, and times 400 frames. Reported time is the median of
the seven sample averages. A counting Program runs the actual Screen layout,
render, diff, style changes, cursor sequences, and buffered ANSI serialization.
It does not emulate terminal painting.

Measured locally on arm64, Node v24.22.3. The baseline is commit
`ba18632d2d97f03043d42464b0b6362082962c60`. The same demo is used before and
after; the baseline loader substitutes that commit's original core Buffer and
Unicode predicate. Loader/transpilation work happens before timing begins.
Before and after were run adjacent to each other for each workload.

## Initial correctness patch results

| Workload     | Before ms/frame | After ms/frame | Time change |  ANSI bytes/frame | Cursor moves/frame |
| ------------ | --------------: | -------------: | ----------: | ----------------: | -----------------: |
| dense-emoji  |           3.512 |          3.403 |       -3.1% |     14797 → 39169 |          48 → 2928 |
| sparse-emoji |           1.241 |          1.221 |       -1.6% | 3249.81 → 6296.31 |          240 → 600 |
| dense-ascii  |           0.856 |          0.871 |        1.7% |       8397 → 8397 |            48 → 48 |

The timing changes are small relative to sample variation; this run does **not**
establish a speedup or a meaningful CPU regression. The output increase is
deterministic and substantial: roughly 2.65× for dense emoji and 1.94× for
sparse emoji. ASCII output is unchanged.

These timings exclude stdout/PTY transport and Ghostty/iTerm's processing,
shaping, and painting costs. Additional ANSI bytes and cursor moves may cost
more in an actual emulator, especially over a remote connection. Live
before/after PTY runs exercised the animation and confirmed that the patched
output pre-clears and re-anchors around emoji, but are not emulator latency
benchmarks.

## Compact ANSI follow-up

The initial correctness patch above used three full row/column cursor moves
around each double-wide emoji. The follow-up keeps literal-space clearing
(no dependence on erase/background behavior) but makes three changes:

- Clear both allocated cells by writing two spaces at the current cursor.
  This removes the move to the trailing cell.
- Return with CHA (absolute column) rather than CUP (absolute row and column).
  An optional `sameRow` hint lets real terminals emit shorter ANSI while
  existing headless/custom backends can continue using ordinary `move(x, y)`.
  This works for inline regions even when their physical origin is unknown.
- Defer the post-emoji anchor until the next dirty glyph. Unchanged gaps and
  end-of-row need no movement. The next row always starts with full positioning.

For example, at zero-based (8, 0), ignoring unchanged style sequences:

```text
Initial:   ESC[1;10H SPACE ESC[1;9H 🛠️ ESC[1;11H
Compact:   SPACE SPACE ESC[9G 🛠️ ESC[11G
```

The last CHA is omitted if there is no following dirty glyph. It remains
**absolute horizontally**; a relative post-emoji move would depend on the
terminal's disputed cursor advance. Relative movement back after the two
spaces is also unsafe at the right edge because of pending-wrap behavior.
Save/restore-cursor sequences were not used because they would overwrite the
saved origin of inline terminals.

Incremental experiments, with the same demo workload:

| Variant                         | Dense emoji bytes/frame | Sparse emoji bytes/frame |
| ------------------------------- | ----------------------: | -----------------------: |
| Initial correctness patch       |                  39,169 |                 6,296.31 |
| Two-space pre-clear             |                  32,317 |                 5,439.81 |
| Column-only returns and anchors |                  26,917 |                 4,764.81 |
| Deferred anchors (retained)     |                  26,917 |               3,796.7475 |

A fresh paired run compares commit `8481a1f` with the retained version:

| Workload     | Initial bytes/frame | Compact bytes/frame | Reduction | Cursor moves/frame | ms/frame before → after |
| ------------ | ------------------: | ------------------: | --------: | -----------------: | ----------------------: |
| dense-emoji  |               39169 |               26917 |     31.3% |        2928 → 1968 |           3.846 → 3.553 |
| sparse-emoji |             6296.31 |           3796.7475 |     39.7% |          600 → 360 |           1.342 → 1.280 |
| dense-ascii  |                8397 |                8397 |      0.0% |            48 → 48 |           0.883 → 0.906 |

Output reductions are deterministic. Timing differences remain noisy; these
numbers do not include transport or emulator painting.

To repeat the paired run, use `TEAUI_BENCHMARK_BASELINE=8481a1f` with the same
loader and demo commands below. The loader still supports the original
pre-fix baseline too. It does not substitute the demo or metric collection.

Tests consume actual emitted CUP/CHA sequences in a small emulator with
one- and two-cell emoji advances, including stale text, current colors,
unchanged gaps, pending wrap at the right edge, and row transitions.

<details>
<summary>Raw compact-ANSI measurements</summary>

```json
{
  "dense": {
    "before": {
      "workload": "dense-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 3.84587896,
      "sampleMsPerFrame": [
        3.7772362499999996, 3.8244303124999988, 3.8274293750000017, 3.84587896,
        3.8523632275, 3.8719265625, 3.9232077075000005
      ],
      "bytesPerFrame": 39169,
      "movesPerFrame": 2928
    },
    "after": {
      "workload": "dense-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 3.5530829174999963,
      "sampleMsPerFrame": [
        3.3770876050000003, 3.5260288549999994, 3.5411202074999983,
        3.5530829174999963, 3.5747882299999993, 3.651443022499998,
        5.2627007274999995
      ],
      "bytesPerFrame": 26917,
      "movesPerFrame": 1968
    }
  },
  "sparse": {
    "before": {
      "workload": "sparse-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 1.3418423975000007,
      "sampleMsPerFrame": [
        1.15655823, 1.1727845825, 1.334831875, 1.3418423975000007,
        1.3442866675000005, 1.3478510425, 1.3584432300000002
      ],
      "bytesPerFrame": 6296.31,
      "movesPerFrame": 600
    },
    "after": {
      "workload": "sparse-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 1.2804545825000002,
      "sampleMsPerFrame": [
        1.1122630199999999, 1.2689633325, 1.2764609374999998,
        1.2804545825000002, 1.2818016675000001, 1.2900107275000006,
        1.2988614599999997
      ],
      "bytesPerFrame": 3796.7475,
      "movesPerFrame": 360
    }
  },
  "ascii": {
    "before": {
      "workload": "dense-ascii",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 0.8834976050000001,
      "sampleMsPerFrame": [
        0.8803935425000003, 0.8822271875000002, 0.883249585000001,
        0.8834976050000001, 0.8863518750000003, 0.9019310425, 0.902518125
      ],
      "bytesPerFrame": 8397,
      "movesPerFrame": 48
    },
    "after": {
      "workload": "dense-ascii",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 0.9059099999999998,
      "sampleMsPerFrame": [
        0.8901451049999998, 0.8977125000000001, 0.9046110424999999,
        0.9059099999999998, 0.9362641650000001, 1.0518299999999998,
        1.0519583324999997
      ],
      "bytesPerFrame": 8397,
      "movesPerFrame": 48
    }
  }
}
```

</details>

## Reproduce

```sh
pnpm -C apps/demos build

# Interactive, Ctrl-C to exit:
pnpm demo emoji-screensaver
pnpm demo emoji-screensaver --sparse

# Repeat each command with --sparse or --ascii for the other workloads.
TEAUI_BENCHMARK_BASELINE=ba18632d2d97f03043d42464b0b6362082962c60 \
  node --loader ./apps/demos/emoji-benchmark-baseline.mjs \
  apps/demos/.dist/emoji-screensaver.js --benchmark

node apps/demos/.dist/emoji-screensaver.js --benchmark
```

For the pre-fix API, the baseline loader exposes the old predicate under the
new name only to satisfy the current export barrel. For later commits, it
uses their existing export unchanged.
It makes no changes to source files, compiled files, or Git configuration.

## Raw measurements

```json
{
  "dense": {
    "before": {
      "workload": "dense-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 3.511814374999999,
      "sampleMsPerFrame": [
        3.3526041675, 3.491884585, 3.5058896875000003, 3.511814374999999,
        3.5118227075000026, 3.5157703125000013, 3.5261628125000017
      ],
      "bytesPerFrame": 14797,
      "movesPerFrame": 48
    },
    "after": {
      "workload": "dense-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 3.402835312500001,
      "sampleMsPerFrame": [
        3.2100314575, 3.380600522499999, 3.3840428124999993, 3.402835312500001,
        3.4049736475000008, 3.4071337500000025, 3.414720937499999
      ],
      "bytesPerFrame": 39169,
      "movesPerFrame": 2928
    }
  },
  "sparse": {
    "before": {
      "workload": "sparse-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 1.2409160399999997,
      "sampleMsPerFrame": [
        1.0772691675, 1.2326298974999998, 1.2394828124999993,
        1.2409160399999997, 1.2461278125000002, 1.2477260424999996,
        1.2487097925000001
      ],
      "bytesPerFrame": 3249.81,
      "movesPerFrame": 240
    },
    "after": {
      "workload": "sparse-emoji",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 1.2214597900000002,
      "sampleMsPerFrame": [
        1.0461196874999998, 1.2085747900000001, 1.2169389574999991,
        1.2214597900000002, 1.2220771875000003, 1.2246253124999997, 1.2290457275
      ],
      "bytesPerFrame": 6296.31,
      "movesPerFrame": 600
    }
  },
  "ascii": {
    "before": {
      "workload": "dense-ascii",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 0.8563676025000001,
      "sampleMsPerFrame": [
        0.8382090625, 0.8427104175000005, 0.8461352075000002,
        0.8563676025000001, 0.8579071875, 0.8728566674999999, 0.8748612500000001
      ],
      "bytesPerFrame": 8397,
      "movesPerFrame": 48
    },
    "after": {
      "workload": "dense-ascii",
      "width": 160,
      "height": 48,
      "warmup": 100,
      "frames": 400,
      "samples": 7,
      "medianMsPerFrame": 0.8706204175000002,
      "sampleMsPerFrame": [
        0.8454077075000004, 0.8467681250000004, 0.8507604174999994,
        0.8706204175000002, 0.8761457275000001, 1.0219416650000006,
        1.0248506250000002
      ],
      "bytesPerFrame": 8397,
      "movesPerFrame": 48
    }
  }
}
```
