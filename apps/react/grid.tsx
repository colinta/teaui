import React, {useState} from 'react'
import {
  Button,
  Checkbox,
  Grid,
  H4,
  Scrollable,
  Separator,
  Stack,
  Text,
  run,
} from '@teaui/react'
import {interceptConsoleLog} from '@teaui/core'

// ── Tab: Grid ───────────────────────────────────────────────────────────────

interface Item {
  name: string
  qty: number
  price: number
  inStock: boolean
}

const INITIAL_ITEMS: Item[] = [
  {name: 'Apples', qty: 12, price: 1.2, inStock: true},
  {name: 'Bananas', qty: 6, price: 0.25, inStock: true},
  {name: 'Cherries', qty: 40, price: 8.5, inStock: false},
]
const MORE_ITEMS: Item[] = [
  {name: 'Dates', qty: 3, price: 12, inStock: true},
  {name: 'Elderberries', qty: 25, price: 6.75, inStock: false},
  {name: 'Figs', qty: 9, price: 4.1, inStock: true},
  {name: 'Grapes', qty: 18, price: 3.3, inStock: true},
]
const LOREM = 'The quick brown fox jumps over the lazy dog'

export function GridTab() {
  const [items, setItems] = useState(INITIAL_ITEMS)
  const [wideCells, setWideCells] = useState(false)
  const cellPadding = wideCells ? 3 : 1
  const nextItem = MORE_ITEMS[items.length - INITIAL_ITEMS.length]

  function toggleStock(index: number, inStock: boolean) {
    setItems(items =>
      items.map((item, i) => (i === index ? {...item, inStock} : item)),
    )
  }

  return (
    <Stack.down>
      <Stack.right gap={2}>
        <Button
          title="Add row"
          isEnabled={nextItem !== undefined}
          onClick={() => nextItem && setItems(items => [...items, nextItem])}
        />
        <Button
          title="Remove row"
          isEnabled={items.length > 0}
          onClick={() => setItems(items => items.slice(0, -1))}
        />
        <Checkbox
          title="Wide cells"
          value={wideCells}
          onChange={setWideCells}
        />
      </Stack.right>
      <Separator.horizontal />
      <Scrollable.down flex={1}>
        <Stack.down gap={1}>
          <H4>Header rows, align, and fill</H4>
          <Grid cellPadding={cellPadding}>
            <Grid.Columns>
              <Grid.Column />
              <Grid.Column align="right" />
              <Grid.Column align="right" />
              <Grid.Column width="fill" align="center" />
            </Grid.Columns>
            <Grid.Row type="header">
              <Text>Item</Text>
              <Text>Qty</Text>
              <Text>Price</Text>
              <Text>In stock</Text>
            </Grid.Row>
            {items.map((item, index) => (
              <Grid.Row key={item.name}>
                <Text>{item.name}</Text>
                <Text>{String(item.qty)}</Text>
                <Text>{money(item.price)}</Text>
                <Checkbox
                  value={item.inStock}
                  onChange={inStock => toggleStock(index, inStock)}
                />
              </Grid.Row>
            ))}
            <Grid.Row type="header">
              <Text>Total</Text>
              <Text>{String(sum(items.map(item => item.qty)))}</Text>
              <Text>
                {money(sum(items.map(item => item.qty * item.price)))}
              </Text>
            </Grid.Row>
          </Grid>

          <H4>Fixed width and shrink: container is 44 wide</H4>
          <Stack.down width={44}>
            <Grid cellPadding={cellPadding}>
              <Grid.Columns>
                <Grid.Column width={6} />
                <Grid.Column width="shrink" />
              </Grid.Columns>
              <Grid.Row type="header">
                <Text>id</Text>
                <Text>description</Text>
                <Text>status</Text>
              </Grid.Row>
              <Grid.Row>
                <Text>123456789</Text>
                <Text>{LOREM}</Text>
                <Text>ok</Text>
              </Grid.Row>
              <Grid.Row>
                <Text>42</Text>
                <Text>{LOREM}</Text>
                <Text>failed</Text>
              </Grid.Row>
            </Grid>
          </Stack.down>

          <H4>Fill and align</H4>
          <Stack.down width={44}>
            <Grid>
              <Grid.Columns>
                <Grid.Column width="fill" align="center" />
                <Grid.Column align="right" />
              </Grid.Columns>
              <Grid.Row type="header">
                <Text>centered, fill</Text>
                <Text>right</Text>
              </Grid.Row>
              <Grid.Row>
                <Text>a</Text>
                <Text>b</Text>
              </Grid.Row>
              <Grid.Row>
                <Text>wider cell</Text>
                <Text>1,234</Text>
              </Grid.Row>
            </Grid>
          </Stack.down>
        </Stack.down>
      </Scrollable.down>
    </Stack.down>
  )
}

function money(value: number) {
  return `$${value.toFixed(2)}`
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  interceptConsoleLog()
  run(<GridTab />)
}
