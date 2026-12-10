import {Picker, Screen, Stack, Text} from '@teaui/core'

const choices = [
  ['Apple', 'apple'],
  ['Banana', 'banana'],
  ['Cherry', 'cherry'],
  ['Durian', 'durian'],
]

const picked = new Text({text: 'Picked: nothing yet'})

const single = new Picker({
  choices,
  onSubmit: value => {
    picked.text = `Picked: ${value}`
  },
})

const multiple = new Picker({
  choices,
  multiple: true,
  filterable: true,
  selected: ['banana'],
  onSubmit: values => {
    picked.text = `Picked: ${values.join(', ')}`
  },
})

const examples = Stack.down({
  width: 30,
  height: 12,
  children: [
    new Text({text: 'Single selection'}),
    single,
    new Text({text: 'Multiple, filterable'}),
    multiple,
    picked,
  ],
})

await Screen.start(examples)
