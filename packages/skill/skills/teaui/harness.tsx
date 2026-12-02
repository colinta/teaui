/**
 * TeaUI getting-started harness.
 *
 * A small but complete fullscreen TUI that demonstrates the common patterns:
 *   - interceptConsoleLog() + run() entry point
 *   - state with React hooks
 *   - Stack / Box / Separator layout with flex + gap
 *   - Input, Button, Checkbox, ToggleGroup interactive widgets
 *   - a global HotKey to quit and an AutoLegend to advertise shortcuts
 *   - conditional rendering + a ConsoleLog pane for debug output
 *
 * Run it:
 *   npx tsx harness.tsx
 * (or) pnpm tsc && node .dist/harness.js
 *
 * Requires: pnpm install @teaui/core @teaui/react react @types/react
 * Exit with Ctrl-C (or Ctrl-Q, wired below).
 */
import React, {useCallback, useState} from 'react'
import {interceptConsoleLog} from '@teaui/core'
import {
  AutoLegend,
  Box,
  Button,
  Checkbox,
  ConsoleLog,
  H3,
  HotKey,
  Input,
  Separator,
  Space,
  Stack,
  Text,
  ToggleGroup,
  run,
} from '@teaui/react'

// Buffer console output so it doesn't clobber the fullscreen buffer.
interceptConsoleLog()

const PRIORITIES = ['Low', 'Medium', 'High']

interface Todo {
  title: string
  priority: string
  done: boolean
}

function App() {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState(1) // index into PRIORITIES
  const [todos, setTodos] = useState<Todo[]>([])

  const addTodo = useCallback(() => {
    const text = title.trim()
    if (!text) {
      return
    }
    setTodos(prev => [
      ...prev,
      {title: text, priority: PRIORITIES[priority], done: false},
    ])
    console.info(`added todo: ${text} (${PRIORITIES[priority]})`)
    setTitle('')
  }, [title, priority])

  const toggle = useCallback((index: number) => {
    setTodos(prev =>
      prev.map((t, i) => (i === index ? {...t, done: !t.done} : t)),
    )
  }, [])

  const remaining = todos.filter(t => !t.done).length

  return (
    <Box border="rounded" padding={1} flex={1}>
      {/* Quit shortcut — advertised by <AutoLegend /> below. */}
      <HotKey hotKey="C-q" label="Quit" onPress={() => process.exit(0)} />

      <Stack.down gap={1} flex={1}>
        <H3>TeaUI Todo</H3>

        {/* New-todo row */}
        <Stack.right gap={1}>
          <Input
            flex={1}
            value={title}
            placeholder="What needs doing?"
            onChange={setTitle}
            onSubmit={addTodo}
          />
          <ToggleGroup
            titles={PRIORITIES}
            selected={[priority]}
            onChange={changed => setPriority(changed)}
          />
          <Button title="Add" hotKey="C-a" onClick={addTodo} />
        </Stack.right>

        <Separator.horizontal />

        {/* The list */}
        <Stack.down gap={0} flex={1}>
          {todos.length === 0 ? (
            <Text>No todos yet — type one above and press Enter.</Text>
          ) : (
            todos.map((todo, i) => (
              <Stack.right key={i} gap={1}>
                <Checkbox
                  title={todo.title}
                  value={todo.done}
                  onChange={() => toggle(i)}
                />
                <Space flex={1} />
                <Text>[{todo.priority}]</Text>
              </Stack.right>
            ))
          )}
        </Stack.down>

        <Separator.horizontal />
        <Text>
          {remaining} remaining · {todos.length} total
        </Text>

        {/* Live debug log (from console.info above) */}
        <ConsoleLog height={5} />

        <AutoLegend />
      </Stack.down>
    </Box>
  )
}

run(<App />)
