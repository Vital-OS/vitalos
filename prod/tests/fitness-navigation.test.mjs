import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import vm from 'node:vm'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const source = read('src/App.jsx')
const hashCode = source.slice(source.indexOf('const DATE_LIKE'), source.indexOf('function initialRuntimeEdition'))
function routes(store = true) {
  const context = vm.createContext({ STORE_BUILD: store, VALID_TABS: new Set(['home', 'fitness', 'skills']), localToday: () => '2026-11-28', localISO: d => d.toISOString().slice(0, 10), window: { location: { hash: '' } } })
  vm.runInContext(hashCode, context)
  return context
}
test('product fitness nested routes and logbook lenses survive hash roundtrips', () => {
  const c = routes()
  for (const subTab of ['timer', 'timer/run', 'skills', 'skills/handstand', 'logbuch/chronik?week=2026-11-23', 'muscles', 'readiness', 'protokoll']) {
    c.window.location.hash = c.buildHashState({ tab: 'fitness', subTab })
    const state = c.readHashState()
    assert.equal(state.tab, 'fitness')
    assert.equal(state.subTab, subTab)
  }
  c.window.location.hash = '#inbox'
  assert.equal(c.readHashState().tab, 'home')
})
test('fitness child routing shares review state and embeds core skills', () => {
  const src = read('src/shell/FitnessApp.jsx')
  const ctx = vm.createContext({ STORE_BUILD: true })
  vm.runInContext(src.slice(src.indexOf('function resolveFitnessRoute'), src.indexOf('export default')), ctx)
  assert.equal(ctx.resolveFitnessRoute('skills/handstand').coreRoute, 'handstand')
  assert.equal(ctx.resolveFitnessRoute('timer/run').coreRoute, 'sixpack/run')
  assert.equal(ctx.resolveFitnessRoute('history').sessionSubTab, 'history')
  assert.equal(ctx.resolveFitnessRoute('coach').tab, 'gate')
  assert.match(src, /subTab={route.reviewSubTab} onSubNav={setTab}/)
})

test('product Fitness redirects the migrated Skills and 6Pack config paths', () => {
  const src = read('vos-fitness/vite.config.cjs')
  assert.ok(src.includes('src/apps/plan/training/6pack/firebaseConfig.js'))
  assert.ok(src.includes('src/apps/plan/training/6pack/skills/firebase.config.js'))
})

test('product Fitness imports the complete shared entry instead of its own UI', () => {
  assert.deepEqual(readdirSync(new URL('../vos-fitness/src/', import.meta.url)), ['main.jsx'])
  assert.equal(read('vos-fitness/src/main.jsx').trim(), "import '../../../vos-fitness/src/main.jsx'")
  const shared = p => readFileSync(new URL(`../../vos-fitness/src/${p}`, import.meta.url), 'utf8')
  const app = shared('pulse/PulseApp.jsx')
  assert.match(app, /pulse-root--page/)
  assert.match(app, /currentUid.current === user.uid/)
  assert.match(app, /sessionDraft={sessionSelection.uid === user.uid/)
  assert.match(shared('pulse/Pages.jsx'), /initialDraft={sessionDraft}/)
  assert.match(shared('pulse/AuthScreen.jsx'), /sendPasswordResetEmail/)
})
