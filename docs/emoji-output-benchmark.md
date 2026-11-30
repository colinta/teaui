# Emoji output benchmark

## Fix

Terminal emulators can disagree about an emoji's cursor advance even when its
visible glyph spans two cells. Both the core render buffer and the low-level
terminal buffer now:

1. Apply the current cell's style.
2. Pre-clear the trailing cell of an uncertain-width, two-cell glyph.
3. Draw the glyph at its allocated position.
4. Re-anchor the cursor at the next calculated column.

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

## Results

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

The baseline loader is specifically for the pre-fix API: it exposes the old
predicate under the new name only to satisfy the current export barrel.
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
