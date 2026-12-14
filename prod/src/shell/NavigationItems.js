import {
  Dumbbell, Flame, CheckSquare, Settings2,
  Home, UtensilsCrossed, Pill, Microscope, NotebookPen, MoonStar, Shield,
  BarChart3, Zap, DoorOpen, Hammer, LayoutGrid, Trophy, Compass, Target, Landmark, Mic,
  CalendarDays, Camera, GitCommitVertical, CookingPot, Refrigerator, MessageSquareText, Grid3x3,
  Wind, GraduationCap,
} from 'lucide-react'
import { NAV_ITEMS as FITNESS_NAV_ITEMS } from '@constants/NavigationItems.js'

// Hash-Routen der Door-/Game-Tabs: #door/<potential|plan|production|profit> (Door v1),
// #game/<fire|focus|freedom|frame|voice> und #game/door/<phase> (Door v2). Rechtsklick/Long-Press
// auf Door oder Game öffnet die Direktwahl (SUB_NAV.door / SUB_NAV.game, flattenMenuItems).
// Store-Builds (Play/Observe/Operate) zeigen keine Owner-Werkzeuge (2026-11-12):
// - game: Fire/Focus/Freedom/Frame + Taskwarrior = AlphaOS des Owners; SCOPE-OBSERVE-V1
//   „keine Gamification im MVP“.
// - door: läuft derzeit nur über Google Tasks (sensibler OAuth-Scope → Warnschirm
//   „nicht verifizierte App“ für Tester/Play-Prüfung). Zurück, sobald Door ohne
//   Google Tasks (Firestore-nativ) funktioniert.
// Owner-Builds (core) behalten beide Tabs.
export const STORE_BUILD = ['store', 'observe', 'operate'].includes(import.meta.env?.VITE_VOS_EDITION)
const OWNER_ONLY_TABS = new Set(['game', 'door'])
// Relax: Entspannungstrainer-Ausbildung (Modul), Physio-Simulation und Substanz-Katalog
// (braucht /relax-api) sind Owner-Inhalte — relax-dev 207322b gated die Views ebenfalls.
export const FUEL_AI_TABS = new Set(['shutter', 'tagesfaden'])
const storeLabel = (store, owner) => (STORE_BUILD ? store : owner)
export const RELAX_OWNER_TABS = new Set(['ausbildung', 'physio', 'catalog'])

// Desktop-Sidebar: Journal/Fitness/Fuel/Relax/Habits/Door/Game/Setup.
// Fitness-Klick → SessionGate (`skills`); Journal→Fitness bleibt Direkt-Session.
// Door/Game bleiben eigene Top-Level-Tabs.
export const NAV_ITEMS = [
  { id: 'home',     label: 'Journal', Icon: NotebookPen },
  { id: 'fitness',  label: 'Fitness', Icon: Dumbbell, standaloneUrl: 'https://fitness-vos.web.app', sidebarTab: 'skills' },
  { id: 'skills',   label: 'Fitness', Icon: Trophy, standaloneUrl: 'https://vos-skills.web.app', hideInSidebar: true },
  { id: 'fuel',     label: 'Fuel',    Icon: Flame, standaloneUrl: 'https://fuel-vos.web.app' },
  { id: 'relax',    label: 'Relax',   Icon: MoonStar, standaloneUrl: 'https://relax-vos.web.app' },
  { id: 'habits',   label: 'Habits',  Icon: CheckSquare },
  { id: 'door',     label: 'Door',    Icon: DoorOpen },
  { id: 'game',     label: 'Game',    Icon: Compass },
  { id: 'settings', label: 'Setup',   Icon: Settings2 },
].filter(({ id }) => !(STORE_BUILD && OWNER_ONLY_TABS.has(id)))

// 'coach' ist absichtlich nicht in NAV_ITEMS (eigener, bedingt sichtbarer
// Sidebar-Button außerhalb der Haupt-Nav-Schleife, siehe Sidebar.jsx) — muss
// im privaten Build als gültiger Tab gelten, sonst verwirft navigate() den Klick.
// Store-Builds lassen den Tab weg. #coach öffnet in readHashState den sichtbaren Hub.
export const VALID_TABS = new Set(['hub', 'journal', 'sixpack', ...NAV_ITEMS.map(i => i.id), ...(STORE_BUILD ? [] : ['coach'])])

// 6Pack (`timer`) und Skills sind eigene Shell-Apps und duerfen innerhalb
// der eingebetteten Fitness-App nicht nochmals als Unterbereiche erscheinen.
const FITNESS_TOP_LEVEL_APPS = new Set(['timer', 'skills'])
const SHELL_FITNESS_NAV_ITEMS = FITNESS_NAV_ITEMS.map((item) => (
  item.id === 'session' && Array.isArray(item.sub)
    ? { ...item, sub: item.sub.filter(({ id }) => !FITNESS_TOP_LEVEL_APPS.has(id)) }
    : item
))

// Die Shell nutzt dieselbe Fitness-Subnav-Struktur wie src/apps/fitness selbst,
// abgesehen von Unterbereichen, die als eigene Shell-Apps gerendert werden.
const FITNESS_SIDEBAR_NAV = SHELL_FITNESS_NAV_ITEMS
  .filter(({ id }) => id === 'session' || id === 'review' || id === 'learn')
  .map((item) => ({
    ...item,
    hideInFlatNav: item.id === 'session',
  }))

// Log zuerst — die tägliche Kernaktion (analog zu Training bei Fitness),
// Food/Supps/Mikros sind Nachschlagewerke, die man seltener direkt ansteuert.
export const SUB_NAV = {
  fitness: [{ id: 'pulse', label: 'Pulse', Icon: Zap }, ...FITNESS_SIDEBAR_NAV],
  fuel: [
    { id: 'log',           label: 'Log',           Icon: NotebookPen },
    // Schnelleinstiege (src/apps/fuel Frontdoors) und Log-Ansichten als eigene Untertabs;
    // tapboard/shutter/tagesfaden rendert ShellAppRouter über FuelFrontdoors.jsx.
    // Store-Build: deutsche Labels; Shutter/Tagesfaden (KI) sind dort aus (fuel-dev d02cf0b).
    { id: 'tapboard',      label: storeLabel('Schnellwahl', 'Tap Board'),          Icon: Grid3x3 },
    { id: 'shutter',       label: 'Shutter',       Icon: Camera },
    { id: 'tagesfaden',    label: 'Tagesfaden',    Icon: MessageSquareText },
    { id: 'log-dashboard', label: storeLabel('Tagesübersicht', 'Log-Dashboard'),  Icon: LayoutGrid },
    { id: 'log-timeline',  label: storeLabel('Tagesverlauf', 'Timeline'),         Icon: GitCommitVertical },
    { id: 'food',          label: storeLabel('Lebensmittel', 'Food'),             Icon: UtensilsCrossed },
    { id: 'pots',          label: 'Töpfe',         Icon: CookingPot },
    { id: 'kitchen',       label: 'Küche',         Icon: Refrigerator },
    { id: 'supplements',   label: storeLabel('Nahrungsergänzung', 'Supps'),       Icon: Pill },
    { id: 'micros',        label: storeLabel('Mikronährstoffe', 'Mikros'),        Icon: Microscope },
  ].filter(({ id }) => !(STORE_BUILD && FUEL_AI_TABS.has(id))),
  // Die 4 P's des Door-Frameworks (Door v1: src/apps/journal/src/views/door/DoorView.jsx)
  door: [
    { id: 'potential',  label: 'Potential',  Icon: Flame },
    { id: 'plan',       label: 'Plan',       Icon: LayoutGrid },
    { id: 'production', label: 'Production', Icon: Hammer },
    { id: 'profit',     label: 'Profit',     Icon: Trophy },
  ],
  // Game-Maps (src/apps/journal/src/views/game/GameV2View.jsx)
  game: [
    { id: 'fire',    label: 'Fire',    Icon: Flame },
    { id: 'focus',   label: 'Focus',   Icon: Target },
    { id: 'freedom', label: 'Freedom', Icon: Landmark },
    { id: 'frame',   label: 'Frame',   Icon: LayoutGrid },
    { id: 'voice',   label: 'Voice',   Icon: Mic },
    // Door v2 (src/apps/journal/src/views/door/v2/DoorV2View.jsx) als Gruppe unter Game: #game/door/<phase>
    { id: 'door', label: 'Door', Icon: DoorOpen, noDefaultSub: true, sub: [
      { id: 'door/potential',  label: 'Potential',  Icon: Flame },
      { id: 'door/plan',       label: 'Plan',       Icon: LayoutGrid },
      { id: 'door/production', label: 'Production', Icon: Hammer },
      { id: 'door/profit',     label: 'Profit',     Icon: Trophy },
    ] },
  ],
  relax: [
    { id: 'dash',       label: 'Heute',   Icon: Home },
    { id: 'ausbildung', label: 'Modul',   Icon: GraduationCap },
    { id: 'session',    label: 'Praxis',  Icon: MoonStar },
    { id: 'atem',       label: 'Atem',    Icon: Wind },
    { id: 'journal', label: 'Journal', Icon: NotebookPen },
    { id: 'stats',   label: STORE_BUILD ? 'Statistik' : 'Stats', Icon: BarChart3 },
    { id: 'physio',  label: 'Physio',  Icon: Zap },
    { id: 'catalog', label: 'Catalog', Icon: Microscope },
  ].filter(({ id }) => !(STORE_BUILD && RELAX_OWNER_TABS.has(id))),
}

// Gruppierte Karten fürs Fitness-AppGate (App.jsx HomeFitnessGate +
// FitnessApp.jsx eigenes Gate) — SSOT statt zweimal dieselbe flatMap-Logik.
// Flach + ungruppiert (Stand vor 2026-08-06) war der Grund für "man kennt
// sich nicht aus": 9 Karten aus Training/Review/Learn ohne erkennbare
// Zugehörigkeit. Jetzt in Gruppen mit Section-Label, Reihenfolge folgt dem
// Workflow (jetzt trainieren -> danach auswerten -> zum Nachschlagen lernen).
export function buildFitnessGateItems() {
  const session = SHELL_FITNESS_NAV_ITEMS.find((item) => item.id === 'session')
  const review  = SHELL_FITNESS_NAV_ITEMS.find((item) => item.id === 'review')
  const learn   = SHELL_FITNESS_NAV_ITEMS.find((item) => item.id === 'learn')

  return [
    {
      group: 'Pulse',
      items: [{ id: 'pulse', label: 'Pulse', Icon: Zap }],
    },
    {
      group: 'Training',
      items: (session?.sub ?? []).map((item) => (
        item.id === 'today' ? { ...item, label: 'Heute', Icon: CalendarDays } : { ...item }
      )),
    },
    {
      group: 'Review',
      items: [
        { id: 'report', label: 'Bericht', Icon: review?.Icon ?? BarChart3 },
        ...(review?.sub ?? []),
      ],
    },
    {
      group: 'Lernen',
      items: learn?.sub ?? [],
    },
  ]
}

/** Aktive Sidebar-Sektion aus dem Shell-Tab (Drilldown mit Subtabs). */
export function resolveSidebarSection(tab) {
  if (tab === 'home' || tab === 'journal') return 'home'
  if (tab === 'fitness' || tab === 'skills' || tab === 'sixpack') return 'fitness'
  if (tab === 'fuel') return 'fuel'
  if (tab === 'relax') return 'relax'
  if (tab === 'door') return 'door'
  if (tab === 'game') return 'game'
  return null
}

export const SIDEBAR_SECTION_META = {
  home: { label: 'Journal', entryTab: 'home' },
  fitness: { label: 'Fitness', entryTab: 'skills' },
  fuel: { label: 'Fuel', entryTab: 'fuel' },
  relax: { label: 'Relax', entryTab: 'relax' },
  door: { label: 'Door', entryTab: 'door' },
  game: { label: 'Game', entryTab: 'game' },
}

// Flache Menüliste für Kontextmenüs: Gruppen mit `sub` werden zu "Gruppe · Eintrag".
export function flattenMenuItems(items = []) {
  return items.flatMap((item) => (item.sub?.length
    ? item.sub.map((child) => ({ id: child.id, label: `${item.label} · ${child.label}` }))
    : [{ id: item.id, label: item.label }]))
}
