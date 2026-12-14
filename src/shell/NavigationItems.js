import {
  Dumbbell, Flame, CheckSquare, Settings2,
  Home, UtensilsCrossed, Pill, Microscope, NotebookPen, MoonStar,
  BarChart3, Zap, DoorOpen, Hammer, LayoutGrid, Trophy, Compass, Target, Landmark, Mic,
  CalendarDays, Camera, GitCommitVertical, CookingPot, Refrigerator, MessageSquareText, Grid3x3,
  Wind, GraduationCap,
} from 'lucide-react'
import { NAV_ITEMS as FITNESS_NAV_ITEMS } from '@constants/NavigationItems.js'

// Hash-Routen: #door/<phase>, #game/<map|door/<phase>>.
// Desktop-Sidebar: Journal/Fitness/Fuel/Relax/Habits/Door/Game/Setup.
// Fitness-Klick in der Sidebar → SessionGate (`skills`); Journal→Fitness bleibt Direkt-Session.
// Door/Game bleiben eigene Top-Level-Tabs (nicht unter Journal).
export const NAV_ITEMS = [
  { id: 'home',     label: 'Journal', Icon: NotebookPen },
  { id: 'fitness',  label: 'Fitness', Icon: Dumbbell, standaloneUrl: 'https://fitness-vos.web.app', sidebarTab: 'skills' },
  { id: 'skills',   label: 'Fitness', Icon: Trophy, standaloneUrl: 'https://vos-skills.web.app', hideInSidebar: true },
  { id: 'fuel',     label: 'Fuel',    Icon: Flame, standaloneUrl: 'https://vos-fuel.web.app' },
  { id: 'relax',    label: 'Relax',   Icon: MoonStar, standaloneUrl: 'https://relax-vos.web.app' },
  { id: 'habits',   label: 'Habits',  Icon: CheckSquare },
  { id: 'door',     label: 'Door',    Icon: DoorOpen },
  { id: 'game',     label: 'Game',    Icon: Compass },
  { id: 'settings', label: 'Setup',   Icon: Settings2 },
]

// 'coach' ist absichtlich nicht in NAV_ITEMS (eigener, bedingt sichtbarer
// Sidebar-Button außerhalb der Haupt-Nav-Schleife, siehe Sidebar.jsx) — muss
// aber trotzdem als gültiger Tab gelten, sonst verwirft navigate() den Klick.
export const VALID_TABS = new Set(['hub', 'journal', 'sixpack', ...NAV_ITEMS.map(i => i.id), 'coach'])

// Die Shell nutzt dieselbe Fitness-Subnav-Struktur wie src/apps/fitness selbst,
// damit neue Untertabs nicht erneut manuell nachgezogen werden muessen.
const FITNESS_SIDEBAR_NAV = FITNESS_NAV_ITEMS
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
    { id: 'tapboard',      label: 'Tap Board',     Icon: Grid3x3 },
    { id: 'shutter',       label: 'Shutter',       Icon: Camera },
    { id: 'tagesfaden',    label: 'Tagesfaden',    Icon: MessageSquareText },
    { id: 'log-dashboard', label: 'Log-Dashboard', Icon: LayoutGrid },
    { id: 'log-timeline',  label: 'Timeline',      Icon: GitCommitVertical },
    { id: 'food',          label: 'Food',          Icon: UtensilsCrossed },
    { id: 'pots',          label: 'Töpfe',         Icon: CookingPot },
    { id: 'kitchen',       label: 'Küche',         Icon: Refrigerator },
    { id: 'supplements',   label: 'Supps',         Icon: Pill },
    { id: 'micros',        label: 'Mikros',        Icon: Microscope },
  ],
  door: [
    { id: 'potential',  label: 'Potential',  Icon: Flame },
    { id: 'plan',       label: 'Plan',       Icon: LayoutGrid },
    { id: 'production', label: 'Production', Icon: Hammer },
    { id: 'profit',     label: 'Profit',     Icon: Trophy },
  ],
  game: [
    { id: 'fire',    label: 'Fire',    Icon: Flame },
    { id: 'focus',   label: 'Focus',   Icon: Target },
    { id: 'freedom', label: 'Freedom', Icon: Landmark },
    { id: 'frame',   label: 'Frame',   Icon: LayoutGrid },
    { id: 'voice',   label: 'Voice',   Icon: Mic },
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
    { id: 'stats',   label: 'Stats',   Icon: BarChart3 },
    { id: 'physio',  label: 'Physio',  Icon: Zap },
    { id: 'catalog', label: 'Catalog', Icon: Microscope },
  ],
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

export function buildFitnessGateItems() {
  const session = FITNESS_NAV_ITEMS.find((item) => item.id === 'session')
  const review  = FITNESS_NAV_ITEMS.find((item) => item.id === 'review')
  const learn   = FITNESS_NAV_ITEMS.find((item) => item.id === 'learn')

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

export function flattenMenuItems(items = []) {
  return items.flatMap((item) => (item.sub?.length
    ? item.sub.map((child) => ({ id: child.id, label: `${item.label} · ${child.label}` }))
    : [{ id: item.id, label: item.label }]))
}
