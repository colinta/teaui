import {
  Button,
  Checkbox,
  Grid,
  H4,
  Scrollable,
  Separator,
  Stack,
  Text,
} from '@teaui/core'

import {demo} from './demo.js'

interface Item {
  name: string
  qty: number
  price: number
  inStock: boolean
}

const items: Item[] = [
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

// ── Inventory: header rows, aligned columns, widgets in cells ───────────────

const inventory = new Grid()
inventory.setColumn(1, {align: 'right'})
inventory.setColumn(2, {align: 'right'})
inventory.setColumn(3, {width: 'fill', align: 'center'})

function rebuild() {
  inventory.removeAllChildren()
  inventory.addRow(
    [text('Item'), text('Qty'), text('Price'), text('In stock')],
    'header',
  )
  for (const item of items) {
    inventory.addRow([
      text(item.name),
      text(String(item.qty)),
      text(money(item.price)),
      new Checkbox({
        value: item.inStock,
        onChange(value) {
          item.inStock = value
        },
      }),
    ])
  }
  inventory.addRow(
    [
      text('Total'),
      text(String(sum(items.map(item => item.qty)))),
      text(money(sum(items.map(item => item.qty * item.price)))),
    ],
    'header',
  )
}
rebuild()

const addRow = new Button({
  title: 'Add row',
  isEnabled: true,
  onClick() {
    const item = MORE_ITEMS[items.length - 3]
    if (item) {
      items.push({...item})
      rebuild()
    }
    addRow.isEnabled = items.length - 3 < MORE_ITEMS.length
    removeRow.isEnabled = items.length > 0
  },
})
const removeRow = new Button({
  title: 'Remove row',
  onClick() {
    items.pop()
    rebuild()
    addRow.isEnabled = items.length - 3 < MORE_ITEMS.length
    removeRow.isEnabled = items.length > 0
  },
})
const wideCells = new Checkbox({
  title: 'Wide cells',
  value: false,
  onChange(value) {
    inventory.cellPadding = value ? 3 : 1
    narrowTruncate.cellPadding = value ? 3 : 1
  },
})

// ── Column widths, in a 44 column container ─────────────────────────────────

const LOREM = 'The quick brown fox jumps over the lazy dog'

const narrowTruncate = new Grid()
narrowTruncate.setColumn(0, {width: 6})
narrowTruncate.setColumn(1, {width: 'shrink'})
narrowTruncate.addRow(
  [text('id'), text('description'), text('status')],
  'header',
)
narrowTruncate.addRow([text('123456789'), text(LOREM), text('ok')])
narrowTruncate.addRow([text('42'), text(LOREM), text('failed')])

const centered = new Grid()
centered.setColumn(0, {width: 'fill', align: 'center'})
centered.setColumn(1, {align: 'right'})
centered.addRow([text('centered, fill'), text('right')], 'header')
centered.addRow([text('a'), text('b')])
centered.addRow([text('wider cell'), text('1,234')])

demo(
  Stack.down([
    Stack.right({gap: 2, children: [addRow, removeRow, wideCells]}),
    Separator.horizontal(),
    [
      'flex1',
      Scrollable.down({
        child: Stack.down({
          gap: 1,
          children: [
            H4('Header rows, align, and fill'),
            inventory,
            H4('Fixed width and shrink: container is 44 wide'),
            Stack.down([narrowTruncate], {width: 44}),
            H4('Fill and align'),
            Stack.down([centered], {width: 44}),
          ],
        }),
      }),
    ],
  ]),
)

function text(value: string) {
  return new Text(value)
}

function money(value: number) {
  return `$${value.toFixed(2)}`
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}
