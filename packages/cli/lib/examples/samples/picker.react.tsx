import React, {useState} from 'react'
import {Picker, Stack, Text, run} from '@teaui/react'

const choices: [string, string][] = [
  ['Apple', 'apple'],
  ['Banana', 'banana'],
  ['Cherry', 'cherry'],
  ['Durian', 'durian'],
]

function App() {
  const [picked, setPicked] = useState('nothing yet')

  return (
    <Stack.down width={30} height={12}>
      <Text>Single selection</Text>
      <Picker<string> choices={choices} onSubmit={setPicked} />
      <Text>Multiple, filterable</Text>
      <Picker<string>
        choices={choices}
        multiple
        filterable
        selected={['banana']}
        onSubmit={values => setPicked(values.join(', '))}
      />
      <Text>Picked: {picked}</Text>
    </Stack.down>
  )
}

await run(<App />)
