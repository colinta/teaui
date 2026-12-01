import {performance} from 'node:perf_hooks'
import {
  HeadlessProgram,
  Point,
  Screen,
  Size,
  Style,
  View,
  type Viewport,
} from '@teaui/core'

// Interactive: pnpm demo emoji-screensaver [--sparse] [--ascii]
// Benchmark: pnpm demo emoji-screensaver --benchmark [--sparse] [--ascii]
// Measures the actual Screen render/diff/ANSI serialization path, excluding
// terminal-emulator painting and transport. No frame pacing in benchmark mode.
const EMOJI = ['🥧', '🛠️', '🌊', '🌳', '👨‍👩‍👧‍👦', '🇨🇦']
const ASCII = 'ee'
const TILE_WIDTH = 4
const STYLES = (['blue', 'green', 'magenta', 'cyan'] as const).map(
  background => new Style({background, foreground: 'white', bold: true}),
)
const BACKGROUND = new Style({background: 'black', foreground: 'white'})
const args = new Set(process.argv.slice(2))
const sparse = args.has('--sparse')
const ascii = args.has('--ascii')

class EmojiScreensaver extends View {
  frame = 0

  naturalSize(available: Size) {
    return available
  }

  render(viewport: Viewport) {
    if (viewport.isEmpty) {
      return
    }
    viewport.paint(BACKGROUND)
    const {width, height} = viewport.contentSize
    for (let y = 0; y < height; y++) {
      const style = sparse
        ? BACKGROUND
        : STYLES[(y + this.frame) % STYLES.length]
      for (let x = 0; x + TILE_WIDTH <= width; x += TILE_WIDTH) {
        const phase = x / TILE_WIDTH + y + this.frame
        const showEmoji = sparse ? phase % 16 === 0 : phase % 2 === 0
        const emojiIndex = Math.floor(phase / (sparse ? 16 : 2)) % EMOJI.length
        const text = !ascii && showEmoji ? EMOJI[emojiIndex] : ASCII
        // Alternate ASCII with emoji in the same footprint to stress overwrites.
        viewport.write(text + '  ', new Point(x, y), style)
      }
    }
  }
}

class CountingProgram extends HeadlessProgram {
  bytes = 0
  moves = 0
  #parts: string[] = []

  move(x: number, y: number, sameRow = false) {
    this.moves++
    this.#parts.push(sameRow ? `\x1b[${x + 1}G` : `\x1b[${y + 1};${x + 1}H`)
  }

  write(text: string) {
    this.#parts.push(text)
  }

  flush() {
    this.bytes += Buffer.byteLength(this.#parts.join(''))
    this.#parts = []
  }

  resetCounters() {
    this.bytes = 0
    this.moves = 0
  }
}

function benchmark() {
  const width = 160
  const height = 48
  const warmup = 100
  const frames = 400
  const samples = 7
  const timings: number[] = []
  let bytes = 0
  let moves = 0
  for (let sample = 0; sample < samples; sample++) {
    const view = new EmojiScreensaver()
    const program = new CountingProgram({cols: width, rows: height})
    const screen = new Screen(program, view)
    screen.start()
    try {
      for (let frame = 0; frame < warmup; frame++) {
        view.frame++
        screen.render()
      }
      program.resetCounters()
      const start = performance.now()
      for (let frame = 0; frame < frames; frame++) {
        view.frame++
        screen.render()
      }
      timings.push((performance.now() - start) / frames)
      bytes += program.bytes
      moves += program.moves
    } finally {
      screen.stop()
    }
  }
  timings.sort((a, b) => a - b)
  console.info(
    JSON.stringify({
      workload: `${sparse ? 'sparse' : 'dense'}-${ascii ? 'ascii' : 'emoji'}`,
      width,
      height,
      warmup,
      frames,
      samples,
      medianMsPerFrame: timings[Math.floor(samples / 2)],
      sampleMsPerFrame: timings,
      bytesPerFrame: bytes / (samples * frames),
      movesPerFrame: moves / (samples * frames),
    }),
  )
}

async function interactive() {
  const view = new EmojiScreensaver()
  const [screen] = await Screen.start(view)
  const timer = setInterval(() => {
    view.frame++
    screen.render()
  }, 1000 / 30)
  screen.onExit(() => clearInterval(timer))
}

if (args.has('--benchmark')) {
  benchmark()
} else {
  interactive().catch(error => {
    console.error(error)
    process.exitCode = 1
  })
}
