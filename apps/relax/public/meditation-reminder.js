// A worker cannot keep a daily timer alive. Check when the page wakes it,
// or when a supporting browser grants a periodic background sync.
const reminderCache = 'relax-meditation-reminder-v1'
const reminderKey = new URL('meditation-reminder-state', self.registration.scope).href
let reminderQueue = Promise.resolve()
async function meditationReminder(message = {}) {
  const cache = await caches.open(reminderCache)
  const previous = await cache.match(reminderKey)
  const state = previous ? await previous.json() : { enabled: false, time: '07:00' }
  if (message.type === 'meditation-config') {
    if (typeof message.enabled !== 'boolean' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(message.time)) return
    state.enabled = message.enabled
    state.time = message.time
  }
  const now = new Date()
  const day = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const test = message.type === 'meditation-test'
  if (self.Notification.permission === 'granted' && (test || (state.enabled && state.lastDay !== day && time >= state.time && now.getHours() < 12))) {
    await self.registration.showNotification(test ? 'Meditations-Reminder · Test' : 'Zeit für deine Morgenmeditation', {
      body: 'Nimm dir ein paar ruhige Minuten. Öffne Relax und beginne deine Praxis.',
      icon: new URL('icons/icon-192.png', self.registration.scope).href,
      tag: test ? 'relax-meditation-test' : 'relax-morning-meditation',
      data: { meditation: true },
    })
    if (!test) state.lastDay = day
  }
  await cache.put(reminderKey, new Response(JSON.stringify(state)))
}
function queueMeditation(message) {
  reminderQueue = reminderQueue.catch(() => {}).then(() => meditationReminder(message))
  return reminderQueue
}
self.addEventListener('message', event => {
  if (['meditation-config', 'meditation-check', 'meditation-test'].includes(event.data?.type)) event.waitUntil(queueMeditation(event.data))
})
self.addEventListener('periodicsync', event => {
  if (event.tag === 'relax-morning-meditation') event.waitUntil(queueMeditation())
})
self.addEventListener('notificationclick', event => {
  if (!event.notification.data?.meditation) return
  event.notification.close()
  event.waitUntil((async () => {
    const url = new URL('./', self.registration.scope)
    url.hash = 'session'
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const existing = windows.find(client => client.url.startsWith(self.registration.scope))
    if (existing) { await existing.navigate(url.href); await existing.focus() }
    else await self.clients.openWindow(url.href)
  })())
})
