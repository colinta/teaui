import {describe, it, expect, vi} from 'vitest'
import React from 'react'
import {Root, testRender} from '@teaui/core'
import {render} from '../lib/reconciler.js'
import {NotificationsTab} from '../../../apps/react/notifications.js'

vi.mock('@teaui/react', () => import('../lib/index.js'))

function flush(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0))
}

async function click(t: ReturnType<typeof testRender>, label: string) {
  const lines = t.terminal.textContent().split('\n')
  const y = lines.findIndex(line => line.includes(label))
  expect(y, `Visible button: ${label}`).toBeGreaterThanOrEqual(0)
  const x = lines[y].indexOf(label)
  t.sendMouse('mouse.button.down', {x, y})
  t.sendMouse('mouse.button.up', {x, y})
  await flush()
  t.render()
}

describe('Notifications demo', () => {
  it('stacks delete confirmations and returns to the presenting alert', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => {})
    try {
      const root = new Root()
      render({render: vi.fn()} as any, root, <NotificationsTab />)
      await flush()
      const t = testRender(root, {width: 80, height: 40})

      await click(t, 'Delete Item')
      expect(t.terminal.textContent()).toMatchSnapshot('first alert')
      await click(t, 'Confirm Delete')
      await click(t, 'Delete opens a second confirmation.')
      expect(t.terminal.textContent()).toContain('Confirm Delete')

      await click(t, 'Delete…')
      expect(t.terminal.textContent()).toMatchSnapshot('stacked alert')
      expect(log).not.toHaveBeenCalled()
      await click(t, 'Delete permanently?')
      await click(t, 'This cannot be undone.')
      expect(t.terminal.textContent()).toContain('Delete permanently?')

      // Escape dismisses only the topmost modal.
      t.sendKey('escape')
      await flush()
      t.render()
      expect(t.terminal.textContent()).toMatchSnapshot('back to first alert')

      await click(t, 'Delete…')
      await click(t, 'Back')
      expect(t.terminal.textContent()).toContain('Confirm Delete')
      expect(t.terminal.textContent()).not.toContain('Delete permanently?')

      await click(t, 'Delete…')
      t.sendMouse('mouse.button.down', {x: 0, y: 0})
      t.sendMouse('mouse.button.up', {x: 0, y: 0})
      await flush()
      t.render()
      expect(t.terminal.textContent()).toContain('Confirm Delete')
      expect(t.terminal.textContent()).not.toContain('Delete permanently?')
      expect(log).not.toHaveBeenCalled()

      await click(t, 'Delete…')
      await click(t, '[ Delete ]')
      expect(log).toHaveBeenCalledExactlyOnceWith('Deleted!')
      expect(t.terminal.textContent()).not.toContain('Confirm Delete')
      expect(t.terminal.textContent()).not.toContain('Delete permanently?')

      // Reopening starts at the first alert, without a stale nested modal.
      await click(t, 'Delete Item')
      expect(t.terminal.textContent()).toContain('Confirm Delete')
      expect(t.terminal.textContent()).not.toContain('Delete permanently?')
      await click(t, 'Cancel')
      expect(t.terminal.textContent()).not.toContain('Confirm Delete')
    } finally {
      log.mockRestore()
    }
  })
})
