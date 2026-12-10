import {describe, it, expect, vi} from 'vitest'
import React from 'react'
import {Picker, Root, testRender} from '@teaui/core'
import {render} from '../lib/reconciler'
import * as Components from '../lib/components'

const CHOICES: [string, string][] = [
  ['Apple', 'apple'],
  ['Banana', 'banana'],
  ['Cherry', 'cherry'],
]

function renderToRoot(element: React.ReactNode): {root: Root} {
  const root = new Root()
  render({render: vi.fn()} as any, root, element)
  return {root}
}

function flush(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0))
}

describe('Picker', () => {
  it('submits a single value', async () => {
    const onSubmit = vi.fn()
    const {root} = renderToRoot(
      <Components.Picker<string> choices={CHOICES} onSubmit={onSubmit} />,
    )
    await flush()
    expect(root.children[0]).toBeInstanceOf(Picker)

    const t = testRender(root, {width: 20, height: 3})
    expect(t.terminal.textContent()).toMatchSnapshot()
    t.sendKey('down')
    t.sendKey('return')
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('banana')
  })

  it('keeps toggled values when the parent re-renders', async () => {
    let rerender: () => void = () => {}
    let submitted: string[] = []
    function App() {
      const [count, setCount] = React.useState(0)
      rerender = () => setCount(count + 1)
      return (
        <Components.Picker<string>
          choices={CHOICES}
          multiple
          selected={['cherry']}
          heading={`render ${count}`}
          onSubmit={values => {
            submitted = values
          }}
        />
      )
    }
    const {root} = renderToRoot(<App />)
    await flush()

    const t = testRender(root, {width: 20, height: 3})
    t.sendKey('space')
    rerender()
    await flush()
    t.render()
    expect(t.terminal.textContent()).toMatchSnapshot()

    t.sendKey('return')
    expect(submitted).toEqual(['apple', 'cherry'])
  })

  it('filters in React', async () => {
    const {root} = renderToRoot(
      <Components.Picker<string> choices={CHOICES} filterable />,
    )
    await flush()

    const t = testRender(root, {width: 20, height: 4})
    t.sendKey('r')
    t.sendKey('r')
    expect(t.terminal.textContent()).toMatchSnapshot()
  })
})
