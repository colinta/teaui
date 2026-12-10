import {Picker, Screen} from '@teaui/core'

const multiple = process.argv.includes('--multiple')
const filterable = !process.argv.includes('--no-filter')

const CHOICES: [string, string][] = [
  ['Apple', 'apple'],
  ['Apricot', 'apricot'],
  ['Banana', 'banana'],
  ['Blueberry', 'blueberry'],
  ['Cherry', 'cherry'],
  ['Coconut', 'coconut'],
  ['Date', 'date'],
  ['Dragon fruit\n  (pitaya)', 'dragon-fruit'],
  ['Elderberry', 'elderberry'],
  ['Fig', 'fig'],
  ['Grape', 'grape'],
  ['Guava', 'guava'],
]

process.stdout.write(
  [
    `TeaUI inline Picker (${multiple ? 'multiple' : 'single'}${filterable ? ', filterable' : ''})`,
    filterable
      ? 'Type to filter, Backspace edits the query.'
      : 'Type a few letters to jump to a choice.',
    multiple
      ? '↑/↓ or mouse moves, Space/click toggles, Enter submits.'
      : '↑/↓ or mouse moves, Enter/click submits.',
    'Ctrl-C exits. Flags: --multiple, --no-filter',
  ].join('\n') + '\n',
)

function finish(text: string) {
  screen.stop()
  process.stdout.write(`Picked: ${text}\n`)
  process.exit(0)
}

const picker = multiple
  ? new Picker({
      choices: CHOICES,
      multiple: true,
      filterable,
      maxHeight: filterable ? 9 : 8,
      onSubmit: values => finish(values.join(', ') || 'nothing'),
    })
  : new Picker({
      choices: CHOICES,
      filterable,
      maxHeight: filterable ? 9 : 8,
      onSubmit: value => finish(value),
    })

const [screen] = await Screen.start(picker, {
  quitChar: 'C-c',
  display: {mode: 'inline', height: 'natural', clearOnExit: true},
})
