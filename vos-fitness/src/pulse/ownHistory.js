import { scoreNames } from '@lib/exerciseDbs/score.js'

// Eigene, zuletzt geloggte Übungen (Historie + heutiger Tag). Wer im Session-Tab immer
// "Kurzhantel-Bankdrücken schräg" loggt, will bei "Bankdrücken" nicht plötzlich die
// Langhantel-Variante – die eigene Gewohnheit schlägt den Katalog.
//
// Alt-Müll aus dem früheren Pulse-Parser (ID manual_*, Namen mit angehängtem "5x") zählt nicht.
const isJunk = (ex) => /^manual_/.test(String(ex.id || '')) || /\b\d+x\b/i.test(String(ex.name || ''))

export function ownExercises(history, today = []) {
  const map = new Map()
  const add = (ex, date) => {
    const id = ex?.id || ex?.exercise_id
    if (!id || !ex?.name || isJunk({ id, name: ex.name })) return
    const cur = map.get(id)
    const muscles = { primaryMuscles: ex.primaryMuscles || [], secondaryMuscles: ex.secondaryMuscles || [], stabilizers: ex.stabilizers || [] }
    if (!cur) {
      map.set(id, { id, name: ex.name, source: ex.source, ...muscles, count: 1, last: date || '' })
      return
    }
    cur.count += 1
    if (!cur.primaryMuscles.length && muscles.primaryMuscles.length) Object.assign(cur, muscles)
    if ((date || '') > cur.last) cur.last = date || ''
  }
  for (const s of Array.isArray(history) ? history : []) {
    for (const ex of Array.isArray(s?.exercises) ? s.exercises : []) add(ex, s.date)
  }
  for (const ex of Array.isArray(today) ? today : []) add(ex, '9999-12-31')
  return [...map.values()]
}

// Bester eigener Treffer: ein exakter Name gewinnt immer; sonst entscheidet die Gewohnheit
// (häufiger geloggt, dann jünger, dann besserer Namens-Score) unter allen Kandidaten mit Score >= 50.
export function pickOwn(text, own) {
  if (!own?.length) return null
  const cands = own.map((o) => ({ o, s: scoreNames(text, [o.name]) })).filter((x) => x.s >= 50)
  if (!cands.length) return null
  const exact = cands.find((x) => x.s === 100)
  if (exact) return { hit: exact.o, identical: true }
  cands.sort((a, b) => b.o.count - a.o.count || (a.o.last < b.o.last ? 1 : -1) || b.s - a.s)
  return { hit: cands[0].o, identical: false }
}
