import { useState } from 'react'
import { readReminder, reminderSupported, REMINDER_KEY, sendReminder } from '../lib/meditationReminder.js'

export default function MeditationReminder() {
  const [config, setConfig] = useState(readReminder)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const supported = reminderSupported()
  async function save(enabled) {
    setBusy(true)
    try {
      if (enabled && await Notification.requestPermission() !== 'granted') throw new Error('Benachrichtigungen bitte in den Browser-Einstellungen erlauben.')
      const next = { ...config, enabled }
      const registration = await sendReminder('meditation-config', next)
      localStorage.setItem(REMINDER_KEY, JSON.stringify(next))
      setConfig(next)
      let background = false
      if ('periodicSync' in registration) {
        try {
          if (enabled) { await registration.periodicSync.register('relax-morning-meditation', { minInterval: 60 * 60 * 1000 }); background = true }
          else await registration.periodicSync.unregister('relax-morning-meditation')
        } catch { /* Background checks are optional and browser controlled. */ }
      }
      setStatus(enabled ? `Gespeichert.${background ? ' Hintergrundprüfung angefragt.' : ' Erinnerung bei geöffneter App.'}` : 'Erinnerung ausgeschaltet.')
    } catch (error) { setStatus(error.message) }
    finally { setBusy(false) }
  }
  async function test() {
    try {
      if (await Notification.requestPermission() !== 'granted') throw new Error('Benachrichtigungen sind nicht erlaubt.')
      await sendReminder('meditation-test')
      setStatus('Test an den Service Worker gesendet.')
    } catch (error) { setStatus(error.message) }
  }
  return <section className="rounded-2xl border p-4 grid gap-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
    <h3 className="font-bold">Morgenmeditation</h3>
    <p className="text-sm">Täglich zur gewählten Ortszeit, spätestens bis 12 Uhr. {config.enabled ? 'Erinnerung eingeschaltet.' : 'Erinnerung ausgeschaltet.'}</p>
    <label className="flex items-center gap-3">Uhrzeit <input aria-label="Meditationszeit" type="time" min="00:00" max="11:59" value={config.time} onChange={event => setConfig({ ...config, time: event.target.value })} /></label>
    <p className="text-sm" style={{ color: 'var(--muted)' }}>Bei geöffneter App wird die Zeit regelmäßig geprüft. Hintergrundprüfungen hängen vom Browser ab. Bei geschlossener App ist keine pünktliche Erinnerung garantiert. Auf dem iPhone Relax zuerst zum Home-Bildschirm hinzufügen.</p>
    {!supported && <p role="status">Benachrichtigungen sind hier nicht verfügbar. Öffne die installierte Relax-App über HTTPS.</p>}
    <div className="flex flex-wrap gap-3">
      <button className="rounded-lg border px-3 py-2" disabled={!supported || busy || !/^([01]\d|2[0-3]):[0-5]\d$/.test(config.time) || config.time >= '12:00'} onClick={() => save(true)}>Aktivieren / Speichern</button>
      <button className="rounded-lg border px-3 py-2" disabled={!supported || busy} onClick={() => save(false)}>Ausschalten</button>
      <button className="rounded-lg border px-3 py-2" disabled={!supported || busy} onClick={test}>Test senden</button>
    </div>
    <p role="status" className="text-sm">{status}</p>
  </section>
}
