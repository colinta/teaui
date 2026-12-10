import React, {useState} from 'react'
import type {Screen} from '@teaui/core'
import {Picker, Stack, Style, Text, run} from '@teaui/react'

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

export function PickerTab() {
  const [picked, setPicked] = useState('nothing yet')

  return (
    <Stack.down gap={1}>
      <Text>
        <Style bold foreground="cyan">
          Picker
        </Style>{' '}
        — Choose from an always-visible list
      </Text>

      <Stack.right gap={4}>
        <Stack.down>
          <Text>
            <Style bold>Single, type-ahead</Style>
          </Text>
          <Picker<string>
            choices={CHOICES}
            maxHeight={8}
            onSubmit={setPicked}
          />
        </Stack.down>

        <Stack.down>
          <Text>
            <Style bold>Single, filterable</Style>
          </Text>
          <Picker<string>
            choices={CHOICES}
            filterable
            maxHeight={9}
            onSubmit={setPicked}
          />
        </Stack.down>

        <Stack.down>
          <Text>
            <Style bold>Multiple, filterable</Style>
          </Text>
          <Picker<string>
            choices={CHOICES}
            multiple
            filterable
            selected={['banana', 'fig']}
            maxHeight={9}
            onSubmit={values => setPicked(values.join(', ') || 'nothing')}
          />
        </Stack.down>
      </Stack.right>

      <Text>
        Picked: <Style foreground="green">{picked}</Style>
      </Text>
    </Stack.down>
  )
}

function InlinePicker({
  multiple,
  filterable,
  onDone,
}: {
  multiple: boolean
  filterable: boolean
  onDone: (text: string) => void
}) {
  return multiple ? (
    <Picker<string>
      choices={CHOICES}
      multiple
      filterable={filterable}
      maxHeight={filterable ? 9 : 8}
      onSubmit={values => onDone(values.join(', ') || 'nothing')}
    />
  ) : (
    <Picker<string>
      choices={CHOICES}
      filterable={filterable}
      maxHeight={filterable ? 9 : 8}
      onSubmit={onDone}
    />
  )
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const multiple = process.argv.includes('--multiple')
  const filterable = !process.argv.includes('--no-filter')

  process.stdout.write(
    [
      `TeaUI React inline Picker (${multiple ? 'multiple' : 'single'}${filterable ? ', filterable' : ''})`,
      filterable
        ? 'Type to filter, Backspace edits the query.'
        : 'Type a few letters to jump to a choice.',
      multiple
        ? '↑/↓ or mouse moves, Space/click toggles, Enter submits.'
        : '↑/↓ or mouse moves, Enter/click submits.',
      'Ctrl-C exits. Flags: --multiple, --no-filter',
    ].join('\n') + '\n',
  )

  let screen: Screen | undefined
  const finish = (text: string) => {
    screen?.stop()
    process.stdout.write(`Picked: ${text}\n`)
    process.exit(0)
  }

  ;[screen] = await run(
    <InlinePicker
      multiple={multiple}
      filterable={filterable}
      onDone={finish}
    />,
    {
      quitChar: 'C-c',
      display: {mode: 'inline', height: 'natural', clearOnExit: true},
    },
  )
}
