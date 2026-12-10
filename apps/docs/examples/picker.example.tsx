import React, {useState} from 'react'
import {Picker, Stack, Text} from '@teaui/react'

function App() {
  const [color, setColor] = useState('red')

  return (
    <Stack.down gap={1}>
      <Picker
        choices={[
          ['Red', 'red'],
          ['Green', 'green'],
          ['Blue', 'blue'],
          ['Yellow', 'yellow'],
        ]}
        selected={color}
        onSubmit={setColor}
      />
      <Text>Selected: {color}</Text>
    </Stack.down>
  )
}

export default {width: 30, height: 10, title: 'Picker', App}
