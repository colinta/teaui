import {describe, it, expect, vi} from 'vitest'
import React from 'react'
import {
  Box,
  Button,
  Pressable,
  Checkbox,
  Radio,
  RadioGroup,
  Collapsible,
  Drawer,
  FontStyle,
  Header,
  Separator,
  Skeleton,
  Space,
  Stack,
  Scrollable,
  Accordion,
  Grid,
  Tabs,
  Toggle,
  Palette,
  Root,
  Container,
  testRender,
  underline,
} from '@teaui/core'
import {TextContainer, TextLiteral} from '../lib/components/TextReact'
import {render} from '../lib/reconciler'
import * as Components from '../lib/components'

function createMockScreen() {
  return {render: vi.fn()} as any
}

function renderToRoot(element: React.ReactNode): {root: Root} {
  const root = new Root()
  const screen = createMockScreen()
  render(screen, root, element)
  return {root}
}

function flush(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0))
}

describe('component wrappers', () => {
  describe('views', () => {
    it('Br renders a text literal newline', async () => {
      const {root} = renderToRoot(
        <tui-stack direction="down">
          <Components.Br />
        </tui-stack>,
      )
      await flush()
      const stack = root.children[0] as Container
      expect(stack.children[0]).toBeInstanceOf(TextContainer)
      const tc = stack.children[0] as TextContainer
      // TextContainer stores text nodes in .nodes (not .children, which require screen mount)
      expect(tc.nodes[0]).toBeInstanceOf(TextLiteral)
      expect((tc.nodes[0] as TextLiteral).text).toBe('\n')
    })

    it('Checkbox renders a tui-checkbox', async () => {
      const {root} = renderToRoot(<Components.Checkbox />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Checkbox)
    })

    it('Radio renders a tui-radio', async () => {
      const {root} = renderToRoot(<Components.Radio value="one" />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Radio)
    })

    it('Toggle renders a tui-toggle', async () => {
      const {root} = renderToRoot(<Components.Toggle />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Toggle)
    })

    it('FontStyle renders a core FontStyle', async () => {
      const {root} = renderToRoot(
        <Components.FontStyle
          value={{
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
          }}
        />,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(FontStyle)
    })

    it('Header renders a configurable core Header', async () => {
      const {root} = renderToRoot(
        <Components.Header border="double" font="double-struck" dim>
          Custom font
        </Components.Header>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Header)

      const t = testRender(root.children[0], {width: 20, height: 2})
      expect(t.terminal.textContent()).toContain('ℂ𝕦𝕤𝕥𝕠𝕞 𝕗𝕠𝕟𝕥')
      expect(t.terminal.textContent()).toContain('═════════════')
      expect(t.terminal.styleOf('ℂ')).toMatchObject({dim: true})
    })

    it('Separator renders a tui-separator', async () => {
      const {root} = renderToRoot(<Components.Separator />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Separator)
    })

    it('Separator.horizontal sets direction', async () => {
      const {root} = renderToRoot(<Components.Separator.horizontal />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Separator)
    })

    it('Separator.vertical sets direction', async () => {
      const {root} = renderToRoot(<Components.Separator.vertical />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Separator)
    })

    it('Space renders a tui-space', async () => {
      const {root} = renderToRoot(<Components.Space />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Space)
    })

    it('Skeleton renders a tui-skeleton', async () => {
      const {root} = renderToRoot(<Components.Skeleton shape="circle" />)
      await flush()
      expect(root.children[0]).toBeInstanceOf(Skeleton)
    })
  })

  describe('simple containers', () => {
    it('RadioGroup renders with nested Radio children', async () => {
      const {root} = renderToRoot(
        <Components.RadioGroup value="one">
          <Components.Stack.down>
            <Components.Radio value="one" title="One" />
            <Components.Radio value="two" title="Two" />
          </Components.Stack.down>
        </Components.RadioGroup>,
      )
      await flush()
      const group = root.children[0] as RadioGroup<string>
      expect(group).toBeInstanceOf(RadioGroup)
      expect(group.children[0]).toBeInstanceOf(Stack)
      expect((group.children[0] as Stack).children[0]).toBeInstanceOf(Radio)
    })

    it('RadioGroup controls selection through onChange', async () => {
      function App() {
        const [value, setValue] = React.useState('one')
        return (
          <Components.RadioGroup value={value} onChange={setValue}>
            <Components.Stack.down>
              <Components.Radio value="one" title="One" />
              <Components.Radio value="two" title="Two" />
            </Components.Stack.down>
          </Components.RadioGroup>
        )
      }

      const {root} = renderToRoot(<App />)
      await flush()
      const t = testRender(root, {width: 12, height: 2})
      expect(t.terminal.textContent()).toBe('⦿ One\n◯ Two')

      t.sendMouse('mouse.button.down', {x: 0, y: 1})
      t.sendMouse('mouse.button.up', {x: 0, y: 1})
      await flush()
      t.render()

      expect(t.terminal.textContent()).toBe('◯ One\n⦿ Two')
    })

    it('Box renders with children', async () => {
      const {root} = renderToRoot(
        <Components.Box width={10} height={5}>
          <Components.Space />
        </Components.Box>,
      )
      await flush()
      const box = root.children[0] as Container
      expect(box).toBeInstanceOf(Box)
      expect(box.children[0]).toBeInstanceOf(Space)
    })

    it('Button renders with children', async () => {
      const {root} = renderToRoot(
        <Components.Button>
          <Components.Space />
        </Components.Button>,
      )
      await flush()
      const btn = root.children[0] as Container
      expect(btn).toBeInstanceOf(Button)
    })

    it('Button accepts purpose', async () => {
      const {root} = renderToRoot(<Components.Button purpose="primary" />)
      await flush()
      const btn = root.children[0] as Button
      expect(btn.purpose).toBe(Palette.primary)
    })

    it('Button title inherits its foreground after an inline style reset', async () => {
      const {root} = renderToRoot(
        <Components.Button
          title={underline('R') + 'UN'}
          width={5}
          height={1}
          foreground="brightGreen"
          hotKey="s"
          onClick={() => {}}
        />,
      )
      await flush()
      const t = testRender(root.children[0], {width: 5, height: 1})

      const rStyle = t.terminal.styleOf('R')
      expect(rStyle).toMatchObject({
        foreground: 'brightGreen',
        underline: true,
      })
      for (const char of ['U', 'N']) {
        expect(t.terminal.styleOf(char)).toMatchObject({
          foreground: 'brightGreen',
          background: rStyle?.background,
        })
        expect(t.terminal.styleOf(char)?.underline).toBeFalsy()
      }
    })

    it('Pressable children inherit its background, including inline styles', async () => {
      const {root} = renderToRoot(
        <Components.Pressable>
          <Components.Stack.down>
            <Components.Text>
              main <Components.Style foreground="cyan">zone</Components.Style>
            </Components.Text>
            <Components.Text dim>branch · clean</Components.Text>
          </Components.Stack.down>
        </Components.Pressable>,
      )
      await flush()
      const t = testRender(root.children[0], {width: 20, height: 2})
      const background = t.terminal.styleAt(19, 0).background

      for (const [text, x, y] of [
        ['main', 0, 0],
        ['zone', 5, 0],
        ['branch', 0, 1],
      ] as const) {
        expect(t.terminal.styleAt(x, y), text).toMatchObject({background})
      }
    })

    it('Pressable preserves explicit child backgrounds', async () => {
      const {root} = renderToRoot(
        <Components.Pressable>
          <Components.Text>
            <Components.Style background="red">zone</Components.Style>
          </Components.Text>
        </Components.Pressable>,
      )
      await flush()
      const t = testRender(root.children[0], {width: 20, height: 1})

      expect(t.terminal.styleOf('zone')).toMatchObject({background: 'red'})
      expect(t.terminal.styleAt(19, 0).background).not.toBe('red')
    })

    it('Button custom children inherit its background unless they override it', async () => {
      const {root} = renderToRoot(
        <Components.Button border="none" align="left">
          <Components.Text>
            main <Components.Style foreground="cyan">zone</Components.Style>
            <Components.Style background="red">!</Components.Style>
          </Components.Text>
        </Components.Button>,
      )
      await flush()
      const t = testRender(root.children[0], {width: 20, height: 1})
      const background = t.terminal.styleAt(19, 0).background

      expect(t.terminal.styleOf('main')).toMatchObject({background})
      expect(t.terminal.styleOf('zone')).toMatchObject({
        foreground: 'cyan',
        background,
      })
      expect(t.terminal.styleOf('!')).toMatchObject({background: 'red'})
    })

    it('Pressable renders with children, and is not a Button', async () => {
      const {root} = renderToRoot(
        <Components.Pressable>
          <Components.Space />
        </Components.Pressable>,
      )
      await flush()
      const pressable = root.children[0] as Container
      expect(pressable).toBeInstanceOf(Pressable)
      expect(pressable).not.toBeInstanceOf(Button)
      expect(pressable.children[0]).toBeInstanceOf(Space)
    })

    it('Pressable calls onClick and honors focusable', async () => {
      const onClick = vi.fn()
      const {root} = renderToRoot(
        <Components.Pressable onClick={onClick} focusable={false} />,
      )
      await flush()
      const t = testRender(root.children[0], {width: 6, height: 1})
      t.sendMouse('mouse.button.down', {x: 1, y: 0})
      t.sendMouse('mouse.button.up', {x: 1, y: 0})
      expect(onClick).toHaveBeenCalledOnce()
    })

    it('Stack renders with children', async () => {
      const {root} = renderToRoot(
        <Components.Stack direction="down">
          <Components.Space />
        </Components.Stack>,
      )
      await flush()
      const stack = root.children[0] as Container
      expect(stack).toBeInstanceOf(Stack)
      expect(stack.children[0]).toBeInstanceOf(Space)
    })

    it('Stack.down sets direction', async () => {
      const {root} = renderToRoot(
        <Components.Stack.down>
          <Components.Space />
        </Components.Stack.down>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Stack)
    })

    it('Stack.up sets direction', async () => {
      const {root} = renderToRoot(
        <Components.Stack.up>
          <Components.Space />
        </Components.Stack.up>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Stack)
    })

    it('Stack.left sets direction', async () => {
      const {root} = renderToRoot(
        <Components.Stack.left>
          <Components.Space />
        </Components.Stack.left>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Stack)
    })

    it('Stack.right sets direction', async () => {
      const {root} = renderToRoot(
        <Components.Stack.right>
          <Components.Space />
        </Components.Stack.right>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Stack)
    })

    it('Scrollable renders with children', async () => {
      const {root} = renderToRoot(
        <Components.Scrollable>
          <Components.Space />
        </Components.Scrollable>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Scrollable)
    })

    it('Collapsible renders with collapsed and expanded', async () => {
      const {root} = renderToRoot(
        <Components.Collapsible
          collapsed={<Components.Space />}
          expanded={<Components.Box />}
        />,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Collapsible)
    })
  })

  describe('complex containers', () => {
    it('ScrollableList scrolls past the initially visible rows', async () => {
      const data = Array.from({length: 20}, (_, index) => `Item ${index + 1}`)
      const {root} = renderToRoot(
        <Components.ScrollableList
          data={data}
          renderItem={item => <Components.Text>{item}</Components.Text>}
        />,
      )
      await flush()

      const t = testRender(root.children[0], {width: 12, height: 4})
      expect(t.terminal.textContent()).toMatchSnapshot()

      for (let index = 0; index < 50; index++) {
        t.sendMouse('mouse.wheel.down', {x: 2, y: 2})
      }
      expect(t.terminal.textContent()).toMatchSnapshot()
    })

    describe('ScrollableList data changes', () => {
      async function renderList(initial: string[]) {
        let setItems: (items: string[]) => void = () => {}
        function App() {
          const [items, _setItems] = React.useState(initial)
          setItems = _setItems
          return (
            <Components.ScrollableList
              data={items}
              renderItem={item => <Components.Text>{item}</Components.Text>}
            />
          )
        }
        const {root} = renderToRoot(<App />)
        await flush()
        const t = testRender(root.children[0], {width: 12, height: 4})
        return {
          t,
          async set(items: string[]) {
            setItems(items)
            await flush()
            t.render()
          },
        }
      }

      it('shows items added to data', async () => {
        const {t, set} = await renderList(['one', 'two'])
        await set(['one', 'two', 'three'])
        expect(t.terminal.textContent()).toContain('three')
      })

      it('stops showing items removed from data', async () => {
        const {t, set} = await renderList(['one', 'two', 'three'])
        await set(['one'])
        expect(t.terminal.textContent()).toContain('one')
        expect(t.terminal.textContent()).not.toContain('two')
        expect(t.terminal.textContent()).not.toContain('three')
      })

      it('shows replaced items', async () => {
        const {t, set} = await renderList(['one', 'two'])
        await set(['uno', 'dos'])
        expect(t.terminal.textContent()).toContain('uno')
        expect(t.terminal.textContent()).toContain('dos')
        expect(t.terminal.textContent()).not.toContain('one')
      })
    })

    it('Accordion renders with children', async () => {
      const {root} = renderToRoot(
        <Components.Accordion>
          <Components.Accordion.Section>
            <Components.Space />
          </Components.Accordion.Section>
        </Components.Accordion>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Accordion)
    })

    it('Grid renders Grid.Row children as cells', async () => {
      let setHeader: (header: boolean) => void = () => {}
      function App() {
        const [header, _setHeader] = React.useState(true)
        setHeader = _setHeader
        return (
          <Components.Grid>
            <Components.Grid.Row type={header ? 'header' : 'row'}>
              <Components.Text>Name</Components.Text>
              <Components.Text>Qty</Components.Text>
            </Components.Grid.Row>
            <Components.Grid.Row>
              <Components.Text>Apples</Components.Text>
              <Components.Text>3</Components.Text>
            </Components.Grid.Row>
            <Components.Text>below</Components.Text>
          </Components.Grid>
        )
      }
      const {root} = renderToRoot(<App />)
      await flush()
      const grid = root.children[0]
      expect(grid).toBeInstanceOf(Grid)
      expect((grid as Grid).rows.map(row => row.type)).toEqual([
        'header',
        'row',
      ])
      const t = testRender(root, {width: 16, height: 6})
      expect(t.terminal.textContent()).toMatchSnapshot('header')

      setHeader(false)
      await flush()
      t.render()
      expect((grid as Grid).rows[0].type).toBe('row')
      expect(t.terminal.textContent()).toMatchSnapshot('no header')
    })

    it('Grid.Columns configures the columns of the Grid', async () => {
      let setColumns: (columns: number) => void = () => {}
      let setAlign: (align: 'left' | 'right') => void = () => {}
      function App() {
        const [columns, _setColumns] = React.useState(2)
        const [align, _setAlign] = React.useState<'left' | 'right'>('right')
        setColumns = _setColumns
        setAlign = _setAlign
        return (
          <Components.Grid>
            <Components.Grid.Columns>
              <Components.Grid.Column width="natural" />
              {columns >= 2 ? (
                <Components.Grid.Column width={8} align={align} />
              ) : null}
            </Components.Grid.Columns>
            <Components.Grid.Row>
              <Components.Text>short</Components.Text>
              <Components.Text>abc</Components.Text>
            </Components.Grid.Row>
          </Components.Grid>
        )
      }
      const {root} = renderToRoot(<App />)
      await flush()
      const grid = root.children[0] as Grid
      expect(grid.columns).toEqual([
        {width: 'natural'},
        {width: 8, align: 'right'},
      ])
      // columns, and their parent, are not rows or visible content
      expect(grid.rows).toHaveLength(1)
      const t = testRender(root, {width: 22, height: 3})
      expect(t.terminal.textContent()).toMatchSnapshot('right aligned')

      setAlign('left')
      await flush()
      t.render()
      expect(grid.columns[1]).toEqual({width: 8, align: 'left'})
      expect(t.terminal.textContent()).toMatchSnapshot('left aligned')

      setColumns(1)
      await flush()
      t.render()
      expect(grid.columns).toEqual([{width: 'natural'}, {}])
      expect(t.terminal.textContent()).toMatchSnapshot('column removed')
    })

    it('Tabs renders with children', async () => {
      const {root} = renderToRoot(
        <Components.Tabs>
          <Components.Tabs.Section>
            <Components.Space />
          </Components.Tabs.Section>
        </Components.Tabs>,
      )
      await flush()
      expect(root.children[0]).toBeInstanceOf(Tabs)
    })

    it('Tree toggles child rows on click', async () => {
      const {root} = renderToRoot(
        <Components.Tree
          title="Tree"
          data={[{name: 'Parent', children: [{name: 'Child'}]}]}
          getChildren={item => item.children}
          render={item => <Components.Text>{item.name}</Components.Text>}
        />,
      )
      await flush()
      const t = testRender(root, {width: 20, height: 4})
      expect(t.terminal.textContent()).toContain('Parent')
      expect(t.terminal.textContent()).not.toContain('Child')

      t.sendMouse('mouse.button.down', {x: 1, y: 1})
      t.sendMouse('mouse.button.up', {x: 1, y: 1})
      await flush()
      t.render()

      expect(t.terminal.textContent()).toContain('Child')
    })

    it('Table renders renderItem rows', async () => {
      const rows = [{name: 'Alice'}, {name: 'Bob'}]
      const {root} = renderToRoot(
        <Components.Table
          data={rows}
          columns={[{key: 'name', title: 'Name', width: '100%'}]}
          renderItem={row => <Components.Text>{row.name}</Components.Text>}
        />,
      )
      await flush()
      const t = testRender(root, {width: 20, height: 5})

      expect(t.terminal.textContent()).toContain('Alice')
      expect(t.terminal.textContent()).toContain('Bob')
    })

    describe('Drawer', () => {
      it('renders base Drawer with content and drawer', async () => {
        const {root} = renderToRoot(
          <Components.Drawer
            content={<Components.Box />}
            drawer={<Components.Space />}
          />,
        )
        await flush()
        expect(root.children[0]).toBeInstanceOf(Drawer)
      })

      it('supports hiding the drawer entirely when closed', async () => {
        const {root} = renderToRoot(
          <Components.Drawer
            isOpen={false}
            hidesWhenClosed
            content={<Components.Text>XXXXXXXXXXXXXXXXXXXX</Components.Text>}
            drawer={<Components.Text>Drawer</Components.Text>}
          />,
        )
        await flush()
        const t = testRender(root, {width: 20, height: 5})

        expect(t.terminal.textContent()).toBe('XXXXXXXXXXXXXXXXXXXX')
      })

      it('Drawer.top passes content and drawer', async () => {
        const {root} = renderToRoot(
          <Components.Drawer.top
            content={<Components.Box />}
            drawer={<Components.Space />}
          />,
        )
        await flush()
        expect(root.children[0]).toBeInstanceOf(Drawer)
      })

      it('Drawer.right passes content and drawer', async () => {
        const {root} = renderToRoot(
          <Components.Drawer.right
            content={<Components.Box />}
            drawer={<Components.Space />}
          />,
        )
        await flush()
        expect(root.children[0]).toBeInstanceOf(Drawer)
      })

      it('Drawer.bottom passes content and drawer', async () => {
        const {root} = renderToRoot(
          <Components.Drawer.bottom
            content={<Components.Box />}
            drawer={<Components.Space />}
          />,
        )
        await flush()
        const drawer = root.children[0] as Container
        expect(drawer).toBeInstanceOf(Drawer)
        // Verify content and drawer are passed (not just children)
        // Drawer should have both Box and Space as children
        expect(drawer.children.length).toBeGreaterThanOrEqual(2)
      })

      it('Drawer.left passes content and drawer', async () => {
        const {root} = renderToRoot(
          <Components.Drawer.left
            content={<Components.Box />}
            drawer={<Components.Space />}
          />,
        )
        await flush()
        const drawer = root.children[0] as Container
        expect(drawer).toBeInstanceOf(Drawer)
        expect(drawer.children.length).toBeGreaterThanOrEqual(2)
      })
    })
  })
})
