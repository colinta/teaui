import {describe, expect, it} from 'vitest'
import {Button, Stack, Text} from '@teaui/core'
import {mountHost, settle, stack, text} from './harness.js'

describe('ElmHost', () => {
  describe('trees', () => {
    it('renders a tree of core views', () => {
      const h = mountHost({width: 20, height: 4})
      h.render(
        stack([
          text('Count: 0'),
          {t: 'tui-button', p: {title: '+1', width: 8}},
        ]),
      )
      expect(h.text()).toMatchSnapshot()
    })

    it('updates the same views in place when props change', () => {
      const h = mountHost()
      h.render(stack([text('before', {id: 'label'})], {id: 'stack'}))
      const label = h.view<Text>('label')
      const parent = h.view<Stack>('stack')

      h.render(stack([text('after', {id: 'label'})], {id: 'stack'}))
      expect(h.view('label')).toBe(label)
      expect(h.view('stack')).toBe(parent)
      expect(h.text()).toBe('after')
    })

    it('does not update a view whose props did not change', () => {
      const h = mountHost()
      h.render(text('same', {id: 'label'}))
      const label = h.view<Text>('label')
      let updates = 0
      const update = label.update.bind(label)
      label.update = props => {
        updates += 1
        update(props)
      }

      h.render(text('same', {id: 'label'}))
      expect(updates).toBe(0)
      h.render(text('different', {id: 'label'}))
      expect(updates).toBe(1)
    })

    it('adds and removes children', () => {
      const h = mountHost()
      h.render(stack([text('a'), text('b'), text('c')]))
      expect(h.text()).toBe('a\nb\nc')

      h.render(stack([text('a'), text('c')]))
      // unkeyed children match by position, so 'b' becomes 'c'
      expect(h.text()).toBe('a\nc')

      h.render(stack([text('a'), text('c'), text('d'), text('e')]))
      expect(h.text()).toBe('a\nc\nd\ne')
    })

    it('keeps keyed children when they move', () => {
      const h = mountHost()
      const items = (keys: string[]) =>
        stack(keys.map(key => text(key, {k: key, id: key})))
      h.render(items(['a', 'b', 'c', 'd']))
      const views = Object.fromEntries(
        ['a', 'b', 'c', 'd'].map(key => [key, h.view(key)]),
      )

      h.render(items(['d', 'b', 'a']))
      expect(h.text()).toBe('d\nb\na')
      expect(h.view('d')).toBe(views.d)
      expect(h.view('b')).toBe(views.b)
      expect(h.view('a')).toBe(views.a)
      expect(() => h.view('c')).toThrow()

      h.render(items(['c', 'a', 'd', 'b']))
      expect(h.text()).toBe('c\na\nd\nb')
      expect(h.view('a')).toBe(views.a)
      expect(h.view('c')).not.toBe(views.c)
    })

    it('replaces a view when its type changes', () => {
      const h = mountHost()
      h.render(stack([text('label', {id: 'x'})]))
      h.render(stack([{t: 'tui-button', id: 'x', p: {title: 'Go'}}]))
      expect(h.view('x')).toBeInstanceOf(Button)
      expect(h.text()).toContain('Go')
      expect(h.text()).not.toContain('label')
    })

    it('replaces the root', () => {
      const h = mountHost()
      h.render(text('one'))
      h.render(stack([text('two')]))
      expect(h.root.children).toHaveLength(1)
      expect(h.text()).toBe('two')
    })

    it('applies only the newest of several trees, and renders once', () => {
      const h = mountHost()
      h.host.receive({type: 'render', gen: 1, ack: 0, tree: text('one')})
      h.host.receive({type: 'render', gen: 3, ack: 0, tree: text('three')})
      h.host.receive({type: 'render', gen: 2, ack: 0, tree: text('two')})
      h.host.flush()
      expect(h.text()).toBe('three')
      expect(h.renders).toBe(1)
      expect(h.host.gen).toBe(3)
    })

    it('applies trees in a microtask', async () => {
      const h = mountHost()
      h.host.receive({type: 'render', gen: 1, ack: 0, tree: text('later')})
      expect(h.text()).toBe('')
      await settle()
      expect(h.text()).toBe('later')
    })

    it('strips terminal control characters from text', () => {
      const h = mountHost()
      h.render(text('plain \x1b[31mred\x1b[39m'))
      expect(h.text()).toBe('plain [31mred[39m')
      expect(h.t.terminal.styleOf('red')?.foreground).toBeUndefined()
    })

    it('styles text spans', () => {
      const h = mountHost()
      h.render({
        t: 'elm-text',
        p: {
          spans: [
            {text: 'plain '},
            {text: 'bold', style: {bold: true}},
            {text: ' red', style: {foreground: 'red'}},
          ],
        },
      })
      expect(h.text()).toBe('plain bold red')
      expect(h.t.terminal.styleOf('bold')?.bold).toBe(true)
      expect(h.t.terminal.styleOf('red')?.foreground).toBe('red')
      expect(h.t.terminal.styleOf('plain')?.bold).toBeFalsy()
    })
  })

  describe('events', () => {
    it('sends a handler call with its path and the tree gen', async () => {
      const h = mountHost()
      h.render(
        stack([
          text('Count: 0'),
          {t: 'tui-button', p: {title: '+1', hotKey: 'c'}, on: ['onClick']},
        ]),
      )
      h.t.sendKey('c')
      await settle()
      expect(h.sent).toEqual([
        {
          seq: 1,
          gen: 1,
          events: [{path: [1], name: 'onClick', args: []}],
          replies: [],
        },
      ])
    })

    it('sends a click on a button', async () => {
      const h = mountHost({width: 10, height: 1})
      h.render({t: 'tui-button', p: {title: 'Go'}, on: ['onClick']})
      const column = h.text().indexOf('Go')
      h.t.sendMouse('mouse.button.down', {x: column, y: 0})
      h.t.sendMouse('mouse.button.up', {x: column, y: 0})
      await settle()
      expect(h.sent.flatMap(message => message.events)).toEqual([
        {path: [], name: 'onClick', args: []},
      ])
    })

    it('reports paths in the applied tree', async () => {
      const h = mountHost()
      const button = {
        t: 'tui-button',
        k: 'button',
        p: {title: 'Go', hotKey: 'g'},
        on: ['onClick'],
      }
      h.render(stack([button]))
      h.render(stack([text('first', {k: 'first'}), button]))
      h.t.sendKey('g')
      await settle()
      expect(h.sent[0]).toMatchObject({
        gen: 2,
        events: [{path: [1], name: 'onClick'}],
      })
    })

    it('does not listen to handlers that Elm did not declare', async () => {
      const h = mountHost()
      h.render({t: 'tui-button', p: {title: 'Go', hotKey: 'g'}})
      h.t.sendKey('g')
      await settle()
      expect(h.sent).toEqual([])
    })

    it('stops listening when Elm removes the handler', async () => {
      const h = mountHost()
      h.render({
        t: 'tui-button',
        p: {title: 'Go', hotKey: 'g'},
        on: ['onClick'],
      })
      h.render({t: 'tui-button', p: {title: 'Go', hotKey: 'g'}})
      h.t.sendKey('g')
      await settle()
      expect(h.sent).toEqual([])
    })

    it('batches the events of one tick, and numbers each batch', async () => {
      const h = mountHost()
      h.render(
        stack([
          {t: 'tui-button', p: {title: 'A', hotKey: 'a'}, on: ['onClick']},
          {t: 'tui-button', p: {title: 'B', hotKey: 'b'}, on: ['onClick']},
        ]),
      )
      h.t.sendKey('a')
      h.t.sendKey('b')
      await settle()
      h.t.sendKey('a')
      await settle()
      expect(h.sent.map(({seq, events}) => [seq, events.length])).toEqual([
        [1, 2],
        [2, 1],
      ])
      expect(h.sent[0].events.map(event => event.path)).toEqual([[0], [1]])
    })

    it('makes handler arguments JSON-safe', async () => {
      const h = mountHost({width: 20, height: 1})
      h.render({
        t: 'tui-input',
        id: 'input',
        p: {value: ''},
        on: ['onChange'],
      })
      h.root.screen!.requestFocus(h.input('input'))
      h.t.sendKey('x')
      await settle()
      expect(h.sent[0].events).toEqual([
        {path: [], name: 'onChange', args: ['x']},
      ])
    })
  })

  describe('values chosen in a view', () => {
    it("sends a picker's submitted value, as sent in its choices", async () => {
      const h = mountHost({width: 20, height: 3})
      h.render({
        t: 'tui-picker',
        id: 'picker',
        p: {
          choices: [
            ['Red', {hex: '#f00'}],
            ['Blue', {hex: '#00f'}],
          ],
        },
        on: ['onSubmit'],
      })
      h.root.screen!.requestFocus(h.view('picker'))
      h.t.sendKey('down')
      h.t.sendKey('return')
      await settle()
      expect(h.sent.flatMap(message => message.events)).toEqual([
        {path: [], name: 'onSubmit', args: [{hex: '#00f'}]},
      ])
    })
  })

  describe('controlled props', () => {
    function mountInput() {
      const h = mountHost({width: 20, height: 1})
      const input = (value: string, ack: number, placeholder = '') =>
        h.render(
          {
            t: 'tui-input',
            id: 'input',
            p: {value, placeholder},
            on: ['onChange'],
          },
          {ack},
        )
      input('a', 0)
      h.root.screen!.requestFocus(h.input('input'))
      h.t.sendKey('right')
      return {h, input}
    }

    it('keeps typed text that a render from before the event would undo', async () => {
      const {h, input} = mountInput()
      h.t.sendKey('b')
      await settle()
      expect(h.sent.at(-1)?.seq).toBe(1)

      // Elm rendered again, for another reason, before it saw the event (seq 1)
      input('a', 0, 'type here')
      expect(h.input('input').value).toBe('ab')

      // the render from Elm's update for the event
      input('ab', 1)
      expect(h.input('input').value).toBe('ab')
    })

    it('applies the value Elm chose once it has seen the event', async () => {
      const {h, input} = mountInput()
      h.t.sendKey('b')
      await settle()
      input('A', 1)
      expect(h.input('input').value).toBe('A')
    })

    it('puts back a value that Elm did not accept', async () => {
      const {h, input} = mountInput()
      h.t.sendKey('b')
      await settle()
      // Elm ignored the change: same JSON as before
      input('a', 1)
      expect(h.input('input').value).toBe('a')
    })

    it('leaves uncontrolled views alone', async () => {
      const h = mountHost({width: 20, height: 1})
      const tree = {t: 'tui-input', id: 'input', p: {}, on: ['onChange']}
      h.render(tree)
      h.root.screen!.requestFocus(h.input('input'))
      h.t.sendKey('z')
      await settle()
      h.render(tree, {ack: 1})
      expect(h.input('input').value).toBe('z')
    })
  })

  describe('commands', () => {
    it('focuses a view that the same update added', () => {
      const h = mountHost({width: 20, height: 2})
      h.render(stack([text('no input yet')]))
      h.host.receive({type: 'command', name: 'focus', id: 'search'})
      h.host.receive({
        type: 'render',
        gen: 2,
        ack: 0,
        tree: stack([{t: 'tui-input', id: 'search', p: {value: ''}}]),
      })
      h.host.flush()
      h.t.render()
      expect(h.input('search').hasFocus).toBe(true)
    })

    it('ignores focus for an id that is not in the tree', () => {
      const h = mountHost()
      h.render(text('hi'))
      h.host.receive({type: 'command', name: 'focus', id: 'missing'})
      expect(() => h.host.flush()).not.toThrow()
    })

    it('answers a measure query', async () => {
      const h = mountHost({width: 20, height: 4})
      h.render(
        stack([text('top'), {t: 'tui-button', id: 'b', p: {title: 'Go'}}]),
      )
      h.host.receive({type: 'query', qid: 7, name: 'measure', id: 'b'})
      h.host.receive({type: 'query', qid: 8, name: 'measure', id: 'nope'})
      h.host.flush()
      await settle()
      expect(h.sent).toEqual([
        {
          seq: 1,
          gen: 1,
          events: [],
          replies: [
            {qid: 7, value: {x: 0, y: 1, width: 20, height: 1}},
            {qid: 8, value: null},
          ],
        },
      ])
    })

    it('exits with the code, after applying the last tree', async () => {
      const h = mountHost()
      h.render(text('running'))
      h.host.receive({type: 'exit', code: 3})
      h.host.receive({type: 'render', gen: 2, ack: 0, tree: text('goodbye')})
      h.host.flush()
      expect(h.exits).toEqual([3])
      expect(h.text()).toBe('goodbye')

      h.host.receive({type: 'render', gen: 3, ack: 0, tree: text('after')})
      await settle()
      expect(h.text()).toBe('goodbye')
    })

    it('reports an error from Elm', () => {
      const h = mountHost()
      h.host.receive({type: 'error', message: 'protocol mismatch'})
      expect(h.errors).toEqual([new Error('protocol mismatch')])
    })

    it('reports an error thrown while sending to Elm', async () => {
      const h = mountHost()
      h.render({
        t: 'tui-button',
        p: {title: 'Go', hotKey: 'g'},
        on: ['onClick'],
      })
      const failure = new Error('elm crashed')
      h.sent.push = () => {
        throw failure
      }
      h.t.sendKey('g')
      await settle()
      expect(h.errors).toEqual([failure])
    })
  })
})
