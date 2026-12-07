import { test } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'

test('SW reminder respects opt-in, local morning time, daily deduplication and test isolation', async () => {
  const listeners = {}
  const notifications = []
  let stored
  let now = '2026-12-01T06:59:00'
  const RealDate = Date
  const context = vm.createContext({
    URL, Response,
    Date: class extends RealDate { constructor() { super(now) } },
    caches: { open: async () => ({ match: async () => stored ? new Response(stored) : undefined, put: async (_, response) => { stored = await response.text() } }) },
    self: {
      registration: { scope: 'https://relax.example/relax/', showNotification: async (...args) => notifications.push(args) },
      Notification: { permission: 'granted' },
      addEventListener: (type, handler) => { listeners[type] = handler },
    },
  })
  vm.runInContext(readFileSync(new URL('../public/meditation-reminder.js', import.meta.url), 'utf8'), context)
  const send = async data => { let pending; listeners.message({ data, waitUntil: value => { pending = value } }); await pending }
  await send({ type: 'meditation-config', enabled: true, time: '07:00' })
  assert.equal(notifications.length, 0)
  now = '2026-12-01T07:00:00'
  await Promise.all([send({ type: 'meditation-check' }), send({ type: 'meditation-check' })])
  assert.equal(notifications.length, 1)
  await send({ type: 'meditation-test' })
  assert.equal(notifications.length, 2)
  now = '2026-12-02T13:00:00'
  await send({ type: 'meditation-check' })
  assert.equal(notifications.length, 2)
  now = '2026-12-03T08:00:00'
  await send({ type: 'meditation-check' })
  assert.equal(notifications.length, 3)
  await send({ type: 'meditation-config', enabled: false, time: '07:00' })
  now = '2026-12-04T08:00:00'
  await send({ type: 'meditation-check' })
  assert.equal(notifications.length, 3)
  assert.equal(notifications[0][1].icon, 'https://relax.example/relax/icons/icon-192.png')
})
