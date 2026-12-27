import { useEffect, useMemo, useRef, useState } from 'react'
import { getSession, saveSession, searchExercises, getSessionHistory, getExercise, queueForEnrichment } from '@db'
import PulseFeed, { PulseHeader } from './PulseFeed.jsx'
import { ownExercises, pickOwn } from './ownHistory.js'
import { parseLogText, slugify } from './parseLog.js'
import { pickConfidentHit, fold, stem } from '@lib/exerciseDbs/score.js'
import './pulse.css'

// Lokaler Kalendertag (nicht UTC — sonst stimmt der Tag zwischen 0 und 1/2 Uhr nicht).
function isoLocal(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function todayISO() {
  return isoLocal(new Date())
}

// Eindeutigkeits-Bremse für unscharfe Treffer: die getippten Wörter decken mindestens die Hälfte der
// Wörter eines Katalognamens ab. Verhindert "Rudern" → "Rudern Sitzend, Eng", erlaubt
// "Bankdrücken" → "Bankdrücken LH".
export function coversName(text, hit) {
  const toks = (t) => fold(t).split(/[^a-z0-9]+/).filter((w) => w.length > 2).map(stem)
  const typed = new Set(toks(text))
  if (typed.size < 1) return false
  return [hit?.name, hit?.display_name, hit?.german, hit?.english].filter(Boolean).some((n) => {
    const words = toks(n)
    return words.length > 0 && words.filter((w) => typed.has(w)).length / words.length >= 0.5
  })
}

function computeStreak(history, hasToday, date = todayISO()) {
  const days = new Set((Array.isArray(history) ? history : []).map((s) => s?.date))
  if (hasToday) days.add(date)
  let streak = 0
  const cur = new Date(`${date}T12:00:00`)
  cur.setHours(12, 0, 0, 0) // Mittag: setDate bleibt bei Sommerzeitwechsel auf dem richtigen Tag
  // heute zählt nur mit, wenn schon was geloggt ist — sonst ab gestern rückwärts zählen
  if (!days.has(isoLocal(cur))) cur.setDate(cur.getDate() - 1)
  while (days.has(isoLocal(cur))) {
    streak += 1
    cur.setDate(cur.getDate() - 1)
  }
  return streak
}

/**
 * Pulse-Kern: heutiger Feed + Ein-Zeilen-Eingabe. Kennt weder Login noch Seiten
 * noch Wischen — das liefert die jeweilige Hülle (vos-fitness: PulseApp,
 * VitalOS-Shell: FitnessApp-Untertab 'pulse'). `user` kommt von dort.
 */
export default function PulseLog({ user, onOpenMore, onHistory, embedded = false, date = null }) {
  const [exercises, setExercises] = useState([])
  const [pending, setPending] = useState([])
  const [history, setHistory] = useState([])
  const [saveError, setSaveError] = useState(false)
  const sessionRef = useRef(null)
  const exercisesRef = useRef([])
  const loadRef = useRef({ date: null, ok: false, promise: null })
  const saveChain = useRef(Promise.resolve())
  const failedTexts = useRef([])

  // Tagesdaten laden. Geschrieben wird erst, wenn das gelungen ist — sonst würde ein
  // früher Eintrag (oder ein Netzfehler) den bestehenden Tag überschreiben.
  function loadDay(date) {
    const slot = { date, ok: false, promise: null }
    slot.promise = getSession(date).then((s) => {
      if (loadRef.current !== slot) return false
      sessionRef.current = s && typeof s === 'object' ? s : {}
      exercisesRef.current = Array.isArray(s?.exercises) ? s.exercises : []
      setExercises(exercisesRef.current)
      slot.ok = true
      return true
    }).catch(() => false)
    loadRef.current = slot
    return slot.promise
  }

  async function ensureLoaded() {
    const targetDate = date || todayISO()
    const cur = loadRef.current
    if (cur.date === targetDate && (cur.ok || cur.promise)) {
      const ok = await cur.promise
      if (ok) return true
      if (loadRef.current !== cur) return ensureLoaded()
    }
    return loadDay(targetDate)
  }

  useEffect(() => {
    if (!user) return
    loadDay(date || todayISO())
    getSessionHistory(60).then((h) => { setHistory(h); onHistory?.(h) }).catch(() => {})
  }, [user, date])

  const streak = useMemo(() => computeStreak(history, exercises.length > 0, date || todayISO()), [history, exercises, date])

  async function handleLog(text) {
    const parsed = parseLogText(text)
    if (!parsed) return
    if (!(await ensureLoaded())) {
      // Tag nicht ladbar → nichts überschreiben; Text merken, "Nochmal speichern" wiederholt ihn.
      failedTexts.current.push(text)
      setSaveError(true)
      return
    }
    const tempKey = `pending-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setPending((p) => [...p, { ...parsed, _key: tempKey }])

    let id = `inbox_${slugify(parsed.name)}`
    let displayName = parsed.name
    let primaryMuscles = []
    let secondaryMuscles = []
    let stabilizers = []
    let pick = null
    let hitSource = null
    let viaFuzzy = false
    // Zuerst die eigenen zuletzt geloggten Übungen, dann der Katalog.
    const ownPick = pickOwn(parsed.name, ownExercises(history, exercisesRef.current))
    if (ownPick) {
      const o = ownPick.hit
      id = o.id
      displayName = o.name
      primaryMuscles = o.primaryMuscles
      secondaryMuscles = o.secondaryMuscles
      stabilizers = o.stabilizers
      hitSource = o.source || 'unknown'
      viaFuzzy = !ownPick.identical
    }
    if (!ownPick) try {
      const { results } = await searchExercises(parsed.name)
      // Jeder Katalogeintrag ist eine eigene Übung. Übernommen wird nur ein Eintrag mit
      // DEMSELBEN Wortset wie der getippte Text (Reihenfolge/Plural egal). Sonst bleibt der
      // Text Freitext — nichts wird abgeschnitten, ersetzt oder von Nachbarübungen geliehen.
      // (Früher: blind results[0] → "Wide chin ups" wurde zu "ROC-IT Pec Fly machine legs".)
      pick = pickConfidentHit(parsed.name, results || [])
      // Identisch ODER eindeutig: genau ein kuratierter (expert) Treffer, in dem alle getippten
      // Inhaltswörter vorkommen ("Langhantelrudern stehend" → "Vorgebeugtes Langhantelrudern
      // (stehend)"). Mehrdeutiges bleibt Freitext → Inbox-Entwurf. Der Katalogname wird im
      // Feed angezeigt, die Eingabe bleibt in der Notiz.
      const confident = !!pick && !pick.ambiguous && pick.score >= 50 && pick.hit?.source === 'expert' && coversName(parsed.name, pick.hit)
      const hit = pick?.identical || confident ? pick.hit : null
      viaFuzzy = !!hit && !pick.identical
      if (hit) {
        id = hit.id
        hitSource = hit.source || 'unknown'
        displayName = hit.name || parsed.name
        primaryMuscles = hit.primaryMuscles || []
        secondaryMuscles = hit.secondaryMuscles || []
        stabilizers = hit.stabilizers || []
        // Wie der Session-Editor: Treffer ohne Muskeln beim Katalogeintrag nachschlagen.
        if (!primaryMuscles.length && !secondaryMuscles.length) {
          const kb = await getExercise(hit.id).catch(() => null)
          primaryMuscles = kb?.primaryMuscles || kb?.primary_muscles || []
          secondaryMuscles = kb?.secondaryMuscles || kb?.secondary_muscles || []
          stabilizers = kb?.stabilizers || stabilizers
        }
      }
    } catch { /* kein Katalog-Treffer — bleibt Freitext, blockt nichts */ }

    // Keine Muskeln raten: Freitext ohne Katalogtreffer geht als Entwurf in die Übungs-Inbox,
    // die Anreicherung liefert Muskeln (wger/yuhonas-Kandidaten → Expert-Eintrag).

    setPending((p) => p.filter((x) => x._key !== tempKey))
    // Dieselbe Übung nochmal geloggt → Sätze anhängen statt zweiten Eintrag
    // (gleiches Verhalten wie addEx im Session-Editor).
    const existing = exercisesRef.current
    const idx = existing.findIndex((e) => e.id === id)
    const next = idx === -1
      ? [...existing, {
          name: displayName,
          id,
          primaryMuscles,
          secondaryMuscles,
          stabilizers,
          setsArray: parsed.sets,
          // Gleiche Form wie der Session-Tab (useExerciseList.addEx): Katalogtreffer behalten
          // ihre Quelle, Freitext gilt als 'inbox' und geht in die Anreicherung.
          source: hitSource || 'inbox',
          slotId: null,
          note: parsed.freeform || viaFuzzy ? `Pulse-Log: "${parsed.raw}"` : '',
        }]
      : existing.map((e, i) => (i === idx ? { ...e, setsArray: [...(e.setsArray || []), ...parsed.sets] } : e))
    exercisesRef.current = next
    setExercises(next)
    // Nur was es im Katalog wirklich nicht gibt, wird als Entwurf in die Übungs-Inbox gelegt.
    if (idx === -1 && !hitSource) {
      // Anreicherung ist optional und blockt das Loggen nicht.
      Promise.resolve(queueForEnrichment({ id, name: displayName, primaryMuscles, secondaryMuscles, stabilizers, source: 'inbox' })).catch(() => {})
    }
    const current = sessionRef.current || {}
    sessionRef.current = {
      ...current,
      date: loadRef.current.date,
      // Training zeigt die Übungsliste nur im Kraft-Modus; ein reiner Cardio-Tag würde Pulse-Einträge verstecken.
      sessionMode: current.sessionMode && current.sessionMode !== 'cardio' ? current.sessionMode : 'strength',
      exercises: next,
      block: current.block || '',
      location: current.location || '',
      trainingsart: current.trainingsart || 'Kraft',
    }
    await persistSession()
  }

  // Der Eintrag bleibt im Feed sichtbar, auch wenn das Speichern scheitert —
  // die Meldung bleibt stehen, bis ein erneuter Versuch durchgeht.
  // Speichern läuft seriell (kein Überholen älterer Stände) und immer mit dem neuesten Stand.
  function persistSession() {
    const run = async () => {
      try {
        if (!loadRef.current.ok || !sessionRef.current) { setSaveError(true); return }
        await saveSession(loadRef.current.date, sessionRef.current)
        setSaveError(false)
      } catch (err) {
        console.error('[pulse] saveSession fehlgeschlagen', err)
        setSaveError(true)
      }
    }
    saveChain.current = saveChain.current.then(run, run)
    return saveChain.current
  }

  async function retrySave() {
    const texts = failedTexts.current
    failedTexts.current = []
    for (const t of texts) await handleLog(t) // speichert jeweils selbst
    if (!failedTexts.current.length) await persistSession()
  }

  return (
    <div className={embedded ? 'pulse-root pulse-embedded' : 'pulse-log'}>
      <PulseHeader date={date} streak={streak} onOpenMore={onOpenMore} />
      <PulseFeed exercises={exercises} pending={pending} onLog={handleLog} saveError={saveError} onRetrySave={retrySave} />
    </div>
  )
}
