export const REMINDER_KEY = 'relax-morning-meditation-v1'
export function readReminder() {
  try {
    const value = JSON.parse(localStorage.getItem(REMINDER_KEY))
    if (typeof value?.enabled === 'boolean' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value.time)) return value
  } catch { /* Missing or invalid settings use the default. */ }
  return { enabled: false, time: '07:00' }
}
export function reminderSupported() {
  return window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator
}
export async function sendReminder(type, config = {}) {
  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration?.active) throw new Error('Reminder nach Installation bzw. Neuladen der App verfügbar.')
  registration.active.postMessage({ type, ...config })
  return registration
}
export function startReminderChecks() {
  if (!reminderSupported()) return () => {}
  const check = () => sendReminder('meditation-config', readReminder()).catch(() => {})
  check()
  const timer = setInterval(check, 30_000)
  window.addEventListener('focus', check)
  return () => { clearInterval(timer); window.removeEventListener('focus', check) }
}
