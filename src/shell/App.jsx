import { useState, useEffect, useCallback, useRef } from 'react'
import { RefreshCw, Zap } from 'lucide-react'
import { useEscapeKey } from './hooks/useEscapeKey.js'
import { watchAuth, signIn, signInEmail, signUpEmail, signOut, isLocalMode, auth, getUserProfile, getUserSettings, registerShellDevice } from '@db'
import { PRIVACY_URL } from '../../prod/src/cloud/legal.js'
import { PASSWORD_RESET_NEED_EMAIL, PASSWORD_RESET_SENT, passwordResetNotice } from '../../prod/src/cloud/passwordReset.js'
import { NAV_ITEMS, VALID_TABS, SUB_NAV } from './NavigationItems.js'
import Sidebar from './layout/Sidebar.jsx'
import MobileShell from './layout/MobileShell.jsx'
import KeyboardHelp from './KeyboardHelp.jsx'
import { handleNavigationKeys, isEditing } from './keyboard.js'
import UserProfile from './components/common/UserProfile.jsx'
import ErrorBoundary from './components/common/ErrorBoundary.jsx'
import { useApp as useFuelAppStore, useSettings as useFuelStore } from '@fuel/store.js'
import ShellHeader from './ShellHeader.jsx'
import { useShellSettings } from './store.js'
import { shellQueryClient } from './queryClient.js'
import { createAccountState } from './accountState.js'
import ShellAppRouter from './ShellAppRouter.jsx'
import { HomeHubGate } from './HomeGates.jsx'
import { readHashState, buildHashState } from './hashState.js'
import { useRasterShellSkin } from './useRasterShellSkin.js'
import { trackPageView, trackEvent, identifyUser, resetAnalyticsUser } from './cloud/analytics.js'

const accountState = createAccountState(useShellSettings, useFuelStore, shellQueryClient)

const DAY_START = 8
const DAY_END   = 20

export default function App() {
  const initialHashState = readHashState()
  const deepLinkDatePending = useRef(Boolean(initialHashState.date))
  const [isDesktopViewport, setIsDesktopViewport] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia('(min-width: 1024px)').matches
  })
  const [tab, setTab] = useState(() => initialHashState.tab)
  const [fitnessTab, setFitnessTab] = useState(() => {
    const { tab: hashTab, subTab } = initialHashState
    return hashTab === 'fitness' ? (subTab || null) : null
  })
  const [fuelTab, setFuelTab] = useState(() => {
    const { tab: hashTab, subTab } = initialHashState
    return hashTab === 'fuel' && subTab ? subTab : 'food'
  })
  const [homeGate, setHomeGate] = useState(() => {
    const { tab: hashTab, subTab } = initialHashState
    return hashTab === 'home' ? (subTab || null) : null
  })
  const [relaxTab, setRelaxTab] = useState(() => {
    const { tab: hashTab, subTab } = initialHashState
    return hashTab === 'relax' && subTab ? subTab : 'dash'
  })
  const [doorTab, setDoorTab] = useState(() => {
    const { tab: hashTab, subTab } = initialHashState
    return hashTab === 'door' && subTab ? subTab : 'potential'
  })
  const [gameTab, setGameTab] = useState(() => {
    const { tab: hashTab, subTab } = initialHashState
    return hashTab === 'game' && subTab ? subTab : 'fire'
  })
  const [sixpackRoute, setSixpackRoute] = useState(() => (
    initialHashState.tab === 'sixpack' ? (initialHashState.subTab || '') : ''
  ))
  const [skillsRoute, setSkillsRoute] = useState(() => (
    initialHashState.tab === 'skills' ? (initialHashState.subTab || '') : ''
  ))
  const [sessionDate,   setSessionDate]   = useState(() => (
    initialHashState.tab === 'fitness' && initialHashState.subTab === 'session'
      ? initialHashState.date
      : null
  ))
  const [sessionDraft,  setSessionDraft]  = useState(null)

  // Game + Door v2: Shell übernimmt Raster-Papier, solange der Tab aktiv ist.
  useRasterShellSkin(tab === 'game' || tab === 'door')

  function openSession(date, draft = null) {
    setSessionDate(date || null)
    setSessionDraft(draft || null)
    setFitnessTab('session')
    setTab('fitness')
  }

  const [user, setUser]           = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [keyboardHelpOpen, setKeyboardHelpOpen] = useState(false)
  const [authEmail, setAuthEmail]     = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError]     = useState('')
  const [authRegistering, setAuthRegistering] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [resetNotice, setResetNotice] = useState('')
  const [resetError, setResetError] = useState('')

  useEffect(() => watchAuth(nextUser => {
    const uid = isLocalMode() ? 'local' : nextUser?.uid || null
    accountState.switchAccount(uid)
    if (!useShellSettings.getState().displayName && nextUser?.displayName) {
      accountState.applyProfile(uid, { displayName: nextUser.displayName })
    }
    setSessionDraft(null)
    setSessionDate(null)
    setUser(isLocalMode() ? { ...nextUser, uid: 'local' } : nextUser)
    setAuthLoading(false)
  }), [])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const media = window.matchMedia('(min-width: 1024px)')
    const syncViewport = () => setIsDesktopViewport(media.matches)
    syncViewport()
    media.addEventListener('change', syncViewport)
    return () => media.removeEventListener('change', syncViewport)
  }, [])

  // Settings state — SSOT ist der Shell-Store (src/shell/store.js)
  const {
    theme, themeMode, circDark, circLight,
    gender, anatomyModel, age, heightCm, weightKg, recentDays, coverageThreshold,
    runtimeDate, setRuntimeDate, sidebarPinned, setSidebarPinned,
    muscleLanguage, mobileLayout,
  } = useShellSettings()
  const fuelActiveDate = useFuelAppStore(s => s.activeDate)
  const setFuelActiveDate = useFuelAppStore(s => s.setActiveDate)
  const previousRuntimeDateRef = useRef(runtimeDate)
  const previousFuelActiveDateRef = useRef(fuelActiveDate)
  const previousTabRef = useRef(null)
  const [taxonomy, setTaxonomy] = useState(null)

  useEffect(() => {
    if (isLocalMode()) {
      fetch('http://localhost:9100/fitness/muscles')
      .then(r => r.json())
      .then(data => setTaxonomy(data?.muscles || null))
      .catch(() => {})
    }
  }, [])

  useEffect(() => {
    const runtimeDateChanged = runtimeDate !== previousRuntimeDateRef.current
    const fuelDateChanged = fuelActiveDate !== previousFuelActiveDateRef.current
    const enteredFuel = previousTabRef.current !== tab && tab === 'fuel'
    previousRuntimeDateRef.current = runtimeDate
    previousFuelActiveDateRef.current = fuelActiveDate
    previousTabRef.current = tab

    if (tab !== 'fuel' || !runtimeDate || fuelActiveDate === runtimeDate) return
    if (runtimeDateChanged || (enteredFuel && !fuelDateChanged)) {
      setFuelActiveDate(runtimeDate)
    } else if (fuelDateChanged) {
      setRuntimeDate(fuelActiveDate)
    }
  }, [tab, fuelActiveDate, runtimeDate, setFuelActiveDate, setRuntimeDate])

  // Late profile responses cannot update another account.
  useEffect(() => {
    if (!user?.uid || isLocalMode()) return
    let cancelled = false
    const uid = user.uid
    registerShellDevice()
    getUserProfile(uid).then(profile => {
      if (!cancelled) accountState.applyProfile(uid, profile)
    }).catch(error => console.error('Profil konnte nicht geladen werden:', error))
    getUserSettings().then(settings => {
      if (!cancelled) accountState.applyFuelSettings(uid, settings)
    }).catch(error => console.error('Fuel-Einstellungen konnten nicht geladen werden:', error))
    return () => { cancelled = true }
  }, [user?.uid])

  useEffect(() => {
    // setSetting also writes to Firestore; mirroring must never write defaults back.
    useFuelStore.setState({ age, gender, height_cm: heightCm, weight_kg: weightKg })
  }, [age, gender, heightCm, weightKg])

  // Einmalige Migration auf das neue Default-Theme (Redesign 2026-10):
  // wer noch auf dem alten Default "nordic" steht (bzw. nie gewählt hat),
  // bekommt "vital". Bewusst gewählte andere Themes bleiben unangetastet.
  useEffect(() => {
    try {
      if (localStorage.getItem('vitalos-redesign-2026-10')) return
      localStorage.setItem('vitalos-redesign-2026-10', '1')
      const s = useShellSettings.getState()
      if (s.theme === 'nordic') s.setTheme('vital')
      if (s.circDark === 'nordic') s.setCircDark('vital')
      if (s.circLight === 'honey') s.setCircLight('vital-light')
    } catch {}
  }, [])

  useEffect(() => {
    if (themeMode === 'manual') {
      document.documentElement.setAttribute('data-theme', theme)
    } else {
      const hour = new Date().getHours()
      document.documentElement.setAttribute('data-theme', (hour >= DAY_START && hour < DAY_END) ? circLight : circDark)
    }
    // iOS-Statusleiste/Browser-Chrome an den Theme-Hintergrund angleichen
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
    const meta = document.querySelector('meta[name="theme-color"]')
    if (bg && meta) meta.setAttribute('content', bg)
  }, [theme, themeMode, circLight, circDark])

  useEffect(() => {
    const { tab: hashTab, date } = readHashState()
    if ((hashTab === 'home' || hashTab === 'fuel' || hashTab === 'journal' || hashTab === 'habits' || hashTab === 'relax') && date && date !== runtimeDate) {
      setRuntimeDate(date)
    }
    if (hashTab === 'fitness' && readHashState().subTab === 'session' && date) {
      if (date !== runtimeDate) setRuntimeDate(date)
      setSessionDate(date)
    }
  }, [])

  useEffect(() => {
    // Apply a deep-link date before replacing it with the persisted shell date.
    // Nur beim ersten Durchlauf: initialHashState liest bei jedem Render den *aktuellen* Hash,
    // sonst blockierte der alte Hash-Datumswert jede spätere Datumsänderung (Heute, ‹ ›, Datepicker).
    if (deepLinkDatePending.current) {
      deepLinkDatePending.current = false
      if (initialHashState.date && initialHashState.date !== runtimeDate) return
    }
    const locationRoute = readHashState()
    const fitnessRoute = fitnessTab?.startsWith('logbuch') && locationRoute.tab === 'fitness' && locationRoute.subTab?.startsWith('logbuch/') ? locationRoute.subTab : fitnessTab
    const nextHash = tab === 'fitness'
      ? buildHashState({ tab, subTab: fitnessRoute, date: fitnessTab === 'session' ? (sessionDate || runtimeDate) : null })
      : tab === 'home'
        ? buildHashState({ tab, subTab: homeGate, date: homeGate ? null : runtimeDate })
      : tab === 'fuel'
        ? buildHashState({ tab, subTab: fuelTab || 'food', date: runtimeDate })
      : tab === 'relax'
        ? buildHashState({ tab, subTab: relaxTab || 'dash', date: runtimeDate })
      : tab === 'door'
        ? buildHashState({ tab, subTab: doorTab || 'potential' })
      : tab === 'game'
        ? buildHashState({ tab, subTab: gameTab || 'fire' })
      : tab === 'sixpack'
        ? buildHashState({ tab, subTab: sixpackRoute || null })
      : tab === 'skills'
        ? buildHashState({ tab, subTab: skillsRoute || null })
      : tab === 'journal' || tab === 'habits'
        ? buildHashState({ tab, date: runtimeDate })
        : buildHashState({ tab })
    if (window.location.hash !== nextHash) history.pushState(null, '', nextHash)
  }, [tab, fitnessTab, homeGate, fuelTab, relaxTab, doorTab, gameTab, sixpackRoute, skillsRoute, runtimeDate, sessionDate])

  // Analytics: Page-View bei jedem Tab-Wechsel
  useEffect(() => {
    trackPageView(`/${tab}`, `VitalOS · ${tab}`)
    trackEvent('shell_tab_view', { tab })
  }, [tab])

  // Analytics: User identifizieren nach Login
  useEffect(() => {
    if (user?.uid && !isLocalMode()) {
      identifyUser(user.uid, { email: user.email || null })
    }
  }, [user?.uid])

  // Analytics: Reset bei Logout
  useEffect(() => {
    if (!user && !authLoading && !isLocalMode()) {
      resetAnalyticsUser()
    }
  }, [user, authLoading])

  useEffect(() => {
    function syncFromLocation() {
      const { tab: nextTab, subTab, date } = readHashState()
      setTab(nextTab)
      if (nextTab === 'home') setHomeGate(subTab || null)
      if (nextTab === 'home' && date) setRuntimeDate(date)
      if (nextTab === 'fitness') setFitnessTab(subTab || null)
      if (nextTab === 'fitness' && date) setRuntimeDate(date)
      if (nextTab === 'fitness' && subTab === 'session') {
        setSessionDate(date || runtimeDate)
      }
      if (nextTab === 'fuel' && subTab) setFuelTab(subTab)
      if (nextTab === 'fuel' && date) setRuntimeDate(date)
      if ((nextTab === 'journal' || nextTab === 'habits' || nextTab === 'relax') && date) setRuntimeDate(date)
      if (nextTab === 'relax') setRelaxTab(subTab || 'dash')
      if (nextTab === 'door') setDoorTab(subTab || 'potential')
      if (nextTab === 'game') setGameTab(subTab || 'fire')
      if (nextTab === 'sixpack') setSixpackRoute(subTab || '')
      if (nextTab === 'skills') setSkillsRoute(subTab || '')
    }

    window.addEventListener('popstate', syncFromLocation)
    window.addEventListener('hashchange', syncFromLocation)
    return () => {
      window.removeEventListener('popstate', syncFromLocation)
      window.removeEventListener('hashchange', syncFromLocation)
    }
  }, [])

  function navigate(id, subTab = null) {
    if (id === 'journal') {
      setHomeGate(null)
      setTab('home')
      return
    }
    if (id === 'hub') {
      setTab('home')
      setHomeGate('hub')
      return
    }
    if (tab === 'home' && homeGate === 'hub' && id === 'fitness' && !subTab) {
      setHomeGate('fitness')
      setTab('home')
      return
    }
    // Bare Fitness ohne Subtab: SessionGate (Sidebar/Hub). Journal Crossover
    // geht über JournalApp → openSession / navigate('fitness','session').
    if (id === 'fitness' && !subTab) {
      setHomeGate(null)
      setSkillsRoute('')
      setTab('skills')
      return
    }
    if (!VALID_TABS.has(id)) return
    if (id === 'home' && tab === 'home') {
      setHomeGate(subTab || null)
      return
    }
    if (id === tab && subTab == null) return
    if (id === 'home') {
      setHomeGate(subTab || null)
    } else if (tab === 'home' && homeGate === 'hub') {
      setHomeGate(null)
    } else if (tab !== 'home') {
      setHomeGate(null)
    }
    if (id === 'fitness') {
      setFitnessTab(subTab || fitnessTab || null)
    }
    if (id === 'fuel') {
      setFuelTab(subTab || fuelTab || 'food')
    }
    if (id === 'relax') {
      setRelaxTab(subTab || relaxTab || 'dash')
    }
    if (id === 'sixpack' && subTab != null) setSixpackRoute(subTab)
    if (id === 'skills' && subTab != null) setSkillsRoute(subTab)
    setTab(id)
  }

  function navigateFitness(id) {
    setFitnessTab(id)
  }

  function handleHomeGateSelect(id) {
    setHomeGate(null)
    setFitnessTab(id)
    setTab('fitness')
  }

  // Datum aus dem Header (Heute, ‹ ›, Datepicker): ein fest gesetztes Session-Datum würde
  // sonst Hash und Ansicht auf dem alten Tag halten.
  function changeHeaderDate(date) {
    setRuntimeDate(date)
    setSessionDate(null)
    setSessionDraft(null)
  }

  function navigateToDomainDate(id, date) {
    if (date && date !== runtimeDate) setRuntimeDate(date)
    if (id === 'fitness') {
      setHomeGate(null)
      openSession(date || runtimeDate)
      return
    }
    if (id === 'journal') {
      setHomeGate(null)
      setTab('home')
      return
    }
    if (id === 'habits') {
      setHomeGate(null)
      setTab('habits')
      return
    }
    if (id === 'door') {
      setHomeGate(null)
      setDoorTab(doorTab || 'potential')
      setTab('door')
      return
    }
    if (id === 'game') {
      setHomeGate(null)
      setGameTab(gameTab || 'fire')
      setTab('game')
      return
    }
    if (id === 'fuel') {
      setHomeGate(null)
      setFuelTab(fuelTab || 'food')
      setTab('fuel')
    }
  }

  // ── Tastatur-Navigation ───────────────────────────────────────────────
  // Nachgezogen aus src/apps/fitness (fitness-dev 3d501d2). Die Shell mountet
  // src/apps/fitness App.jsx nie, also griff dort nichts davon.
  //
  // ESC-Prinzip: die jeweils oberste offene Ebene schließen. Die Ebenen
  // besitzen ihr ESC-Handling selbst und liegen von innen nach außen:
  //   1. Session-lokale Modals (@view/session, setzt
  //      document.body.dataset.sessionModalOpen) — eigener Handler
  //   2. ExerciseInsightModal + Fitness-Menü-Sheet — in FitnessApp.jsx
  //   3. Home-Gate (Hub-/Fitness-Kacheln über dem Journal) — hier
  // Jede Ebene bricht ab (return), wenn eine tiefere noch offen ist, damit
  // ein ESC-Druck nur genau eine Ebene schließt.
  const handleShellEscape = useCallback(() => {
    if (document.querySelector('dialog[open], [data-shell-nav-dialog]')) return
    if (typeof document !== 'undefined' && document.body.dataset.sessionModalOpen) return
    // Fitness kümmert sich selbst um Inspector + Trainings-Sheet
    if (tab === 'fitness' && fitnessTab && fitnessTab !== 'gate') return
    if (homeGate) setHomeGate(null)
  }, [homeGate, tab, fitnessTab])
  useEscapeKey(handleShellEscape, true)

  useEffect(() => {
    function handleKeyDown(event) {
      if (authLoading || (!user && !isLocalMode()) || event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || isEditing(event.target)) return
      if (document.querySelector('dialog[open]')) return
      if (event.key === '?' && !event.altKey) {
        event.preventDefault()
        setKeyboardHelpOpen(true)
        return
      }
      if (!event.altKey || event.shiftKey || document.querySelector('[aria-modal="true"], [data-shell-overlay], [data-shell-nav-dialog]') || document.body.dataset.sessionModalOpen) return
      const digit = event.code?.match(/^Digit([0-7])$/)?.[1] || (/^[0-7]$/.test(event.key) ? event.key : null)
      if (digit !== null) {
        event.preventDefault()
        navigate(digit === '0' ? 'hub' : NAV_ITEMS[Number(digit) - 1].id)
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      const cycle = NAV_ITEMS.map(i => i.id)
      const currentIdx = cycle.indexOf(tab)
      if (currentIdx === -1) return
      event.preventDefault()
      const delta = event.key === 'ArrowRight' ? 1 : -1
      const nextIdx = (currentIdx + delta + cycle.length) % cycle.length
      navigate(cycle[nextIdx])
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [tab, homeGate, authLoading, user, navigate])

  async function handleAuthSubmit(e) {
    e.preventDefault()
    setAuthError('')
    try {
      if (authRegistering) await signUpEmail(authEmail, authPassword)
        else                 await signInEmail(authEmail, authPassword)
    } catch {
      setAuthError('Anmeldung fehlgeschlagen.')
    }
  }

  async function handlePasswordReset() {
    const email = authEmail.trim()
    setResetNotice('')
    setResetError('')
    if (!email) {
      setResetError(PASSWORD_RESET_NEED_EMAIL)
      return
    }
    setResetBusy(true)
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth')
      await sendPasswordResetEmail(auth, email)
      setResetNotice(PASSWORD_RESET_SENT)
    } catch (error) {
      const outcome = passwordResetNotice(error)
      if (outcome.ok) setResetNotice(outcome.message)
      else setResetError(outcome.message)
    } finally {
      setResetBusy(false)
    }
  }

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-fit-bg">
    <div className="text-fit-dim text-xs font-black uppercase tracking-widest">…</div>
    </div>
  )

    // Local-Mode hat keine Firebase-Auth — user bleibt null, Gate überspringen
    if (!user && !isLocalMode()) return (
      <div
        className="flex min-h-[100dvh] items-center justify-center bg-fit-bg px-5 text-fit-ink"
        style={{ paddingTop: 'var(--safe-top)', paddingBottom: 'var(--safe-bottom)' }}
      >
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[20px]" style={{ background: 'var(--accent)' }}>
              <Zap size={30} strokeWidth={2.2} color="#0b0e14" />
            </div>
            <h1 className="text-[28px] font-bold tracking-tight">VitalOS</h1>
            <p className="mt-1 text-[15px] text-fit-dim">{authRegistering ? 'Neuen Account erstellen' : 'Willkommen zurück'}</p>
          </div>
          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <input type="email" autoComplete="email" placeholder="E-Mail" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required className="vos-surface h-12 w-full rounded-[14px] px-4 text-[16px] text-fit-ink outline-none transition focus:border-fit-accent" />
            <input type="password" autoComplete={authRegistering ? 'new-password' : 'current-password'} placeholder="Passwort" value={authPassword} onChange={e => setAuthPassword(e.target.value)} required className="vos-surface h-12 w-full rounded-[14px] px-4 text-[16px] text-fit-ink outline-none transition focus:border-fit-accent" />
            {authError && <p className="text-center text-[13px] text-fit-red">{authError}</p>}
            <button type="submit" className="vos-press h-12 w-full rounded-[14px] text-[16px] font-semibold" style={{ background: 'var(--accent)', color: '#0b0e14' }}>
              {authRegistering ? 'Account erstellen' : 'Anmelden'}
            </button>
            <button type="button" onClick={handlePasswordReset} disabled={resetBusy} className="w-full text-center text-[14px] text-fit-dim hover:text-fit-accent disabled:opacity-60">
              {resetBusy ? 'Wird gesendet …' : 'Passwort vergessen'}
            </button>
            {resetNotice && <p role="status" className="text-center text-[13px] text-fit-dim">{resetNotice}</p>}
            {resetError && <p role="alert" className="text-center text-[13px] text-fit-red">{resetError}</p>}
          </form>
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'color-mix(in srgb, var(--ink) 12%, transparent)' }} />
            <span className="text-[12px] text-fit-dim">oder</span>
            <div className="h-px flex-1" style={{ background: 'color-mix(in srgb, var(--ink) 12%, transparent)' }} />
          </div>
          <button onClick={signIn} className="vos-press h-12 w-full rounded-[14px] bg-white text-[16px] font-semibold text-black">
            Mit Google anmelden
          </button>
          <button onClick={() => setAuthRegistering(!authRegistering)} className="mt-5 w-full text-[14px] text-fit-dim hover:text-fit-accent">
            {authRegistering ? 'Bereits einen Account? Anmelden' : 'Neu hier? Account erstellen'}
          </button>
          <nav aria-label="Rechtliches" className="mt-6 flex justify-center">
            <a className="text-[13px] text-fit-dim underline underline-offset-2 hover:text-fit-accent" href={PRIVACY_URL}>Datenschutz</a>
          </nav>
        </div>
      </div>
    )

      const settingsProps = { user, signOut }
      const showDesktopChrome = true
      const gateOpen = tab === 'home' && Boolean(homeGate)
      // skills-Tab = Fitness-SessionGate (Header + Fitness-Subnav); CoreSkills-Embed
      // (skillsRoute gesetzt) und 6Pack/coach behalten eigenen Chrome.
      const skillsEmbedOpen = tab === 'skills' && Boolean(skillsRoute)
      const showShellHeader = !['coach', 'sixpack'].includes(tab) && !skillsEmbedOpen && !(tab === 'fitness' && /^(skills|timer)(\/|$)/.test(fitnessTab || '')) && !gateOpen
      const showSidebar = showDesktopChrome && !gateOpen
      const shellSubTab = tab === 'fitness' || tab === 'skills'
        ? (tab === 'skills' ? (skillsRoute || 'session') : fitnessTab)
        : tab === 'fuel'
          ? fuelTab
          : tab === 'relax'
            ? relaxTab
            : tab === 'door'
              ? doorTab
            : tab === 'game'
              ? gameTab
            : tab === 'home'
              ? homeGate
              : null

      const fitnessProps = {
        recentDays, coverageThreshold,
        gender: anatomyModel, muscleLanguage, taxonomy,
        subTab: fitnessTab,
        onSubTab: navigateFitness,
        sessionDate: sessionDate || runtimeDate, sessionDraft, onOpenSession: openSession,
        onRuntimeDateChange: changeHeaderDate,
        onNavigateShell: navigate,
        sidebarPinned, showDesktopChrome,
      }
      const shellSubNav = (tab === 'fitness' || tab === 'skills')
        ? SUB_NAV.fitness
        : tab === 'fuel'
          ? SUB_NAV.fuel
          : tab === 'relax'
            ? SUB_NAV.relax
            : tab === 'door'
              ? SUB_NAV.door
            : tab === 'game'
              ? SUB_NAV.game
            : null
      const shellSubTabSetter = tab === 'fitness'
        ? navigateFitness
        : tab === 'skills'
          ? (id) => {
              if (/^(skills|timer)(\/|$)/.test(id || '')) navigate('skills', id)
              else navigate('fitness', id)
            }
        : tab === 'fuel'
          ? setFuelTab
          : tab === 'relax'
            ? setRelaxTab
            : tab === 'door'
              ? setDoorTab
            : tab === 'game'
              ? setGameTab
            : null
      const shellHeader = <ShellHeader tab={tab} subTab={shellSubTab} runtimeDate={runtimeDate} setRuntimeDate={changeHeaderDate} subNav={shellSubNav} onSubTab={shellSubTabSetter} onNavigateDomain={navigateToDomainDate} />
      const mobileShellHeader = <ShellHeader tab={tab} subTab={shellSubTab} runtimeDate={runtimeDate} setRuntimeDate={changeHeaderDate} compact subNav={shellSubNav} onSubTab={shellSubTabSetter} onNavigateDomain={navigateToDomainDate} />
      const shellViews = <ShellAppRouter tab={tab} fitnessProps={fitnessProps} fuelTab={fuelTab} setFuelTab={setFuelTab} muscleLanguage={muscleLanguage} taxonomy={taxonomy}
      user={user} settingsProps={settingsProps} openSession={openSession} runtimeDate={runtimeDate} onRuntimeDateChange={setRuntimeDate} navigate={navigate} relaxTab={relaxTab} setRelaxTab={setRelaxTab} doorTab={doorTab} setDoorTab={setDoorTab} gameTab={gameTab} setGameTab={setGameTab} homeGate={homeGate} onHomeGateSelect={handleHomeGateSelect} onHomeGateDismiss={() => setHomeGate(null)} sixpackRoute={sixpackRoute} onSixpackRoute={setSixpackRoute} skillsRoute={skillsRoute} onSkillsRoute={setSkillsRoute} />
      const compactShellViews = <ShellAppRouter tab={tab} fitnessProps={fitnessProps} fuelTab={fuelTab} setFuelTab={setFuelTab} muscleLanguage={muscleLanguage} taxonomy={taxonomy}
      user={user} settingsProps={settingsProps} openSession={openSession} compact runtimeDate={runtimeDate} onRuntimeDateChange={setRuntimeDate} navigate={navigate} relaxTab={relaxTab} setRelaxTab={setRelaxTab} doorTab={doorTab} setDoorTab={setDoorTab} gameTab={gameTab} setGameTab={setGameTab} homeGate={homeGate} onHomeGateSelect={handleHomeGateSelect} onHomeGateDismiss={() => setHomeGate(null)} sixpackRoute={sixpackRoute} onSixpackRoute={setSixpackRoute} skillsRoute={skillsRoute} onSkillsRoute={setSkillsRoute} />
      const hubGate = tab === 'home' && homeGate === 'hub'
        ? <HomeHubGate onSelect={navigate} onDismiss={() => setHomeGate(null)} runtimeDate={runtimeDate} openSession={openSession} />
        : null

      return (
        <ErrorBoundary key={user?.uid || 'local'}>
        {/* HIER ist die app-shell Klasse wieder an Ort und Stelle */}
        <div className="app-shell flex min-h-screen overflow-x-clip w-full bg-fit-bg text-fit-ink font-sans transition-colors duration-500" onKeyDown={handleNavigationKeys}>
        <a href="#vos-shell-content" className="vos-skip-link vos-surface rounded-xl px-4 py-3" onClick={(event) => {
          event.preventDefault()
          document.getElementById('vos-shell-content')?.focus()
        }}>Zum Inhalt springen</a>
        {showSidebar && (
        <Sidebar tab={tab} navigate={navigate} pinned={sidebarPinned} setPinned={setSidebarPinned} user={user} onKeyboardHelp={() => setKeyboardHelpOpen(true)}
        subNav={shellSubNav}
        subTab={shellSubTab}
        onSubTab={shellSubTabSetter}>
        <UserProfile user={user} subtitle={isLocalMode() ? `${user?.email || 'localhost'} · localhost` : (user?.email || '')} onOpenSettings={() => navigate('settings')} />
        {!isLocalMode() && (
          <button onClick={signOut} className="w-full flex items-center justify-center gap-2 py-2 text-[10px] font-black uppercase tracking-widest text-fit-red bg-fit-red/5 border border-fit-red/10 rounded-xl hover:bg-fit-red/10 transition-all">
          Logout
          </button>
        )}
        <button onClick={() => window.location.reload()} className="w-full flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest text-fit-dim bg-fit-bg2 rounded-xl hover:bg-white/5 transition-all">
        <RefreshCw size={14} /> Refresh
        </button>
        </Sidebar>
        )}

        <div className={`flex-1 min-w-0 transition-all duration-500 ease-in-out ${showSidebar ? (sidebarPinned ? 'lg:ml-[304px]' : 'lg:ml-[108px]') : ''}`}>
        {isDesktopViewport ? (
          <>
          {showShellHeader ? shellHeader : null}
          <main id="vos-shell-content" tabIndex={-1} className="relative min-h-[100dvh]">
          {shellViews}
          {hubGate}
          </main>
          </>
        ) : mobileLayout === 'fuel' ? (
          <>
          {/* Mobile: Fuel-Layout */}
          <MobileShell
            tab={tab}
            navigate={navigate}
            mobileLayout="fuel"
            onKeyboardHelp={() => setKeyboardHelpOpen(true)}
            header={showShellHeader ? mobileShellHeader : null}
            subNav={shellSubNav}
            subTab={shellSubTab}
            onSubTab={shellSubTabSetter}
          >
          {compactShellViews}
          {hubGate}
          </MobileShell>
          </>
        ) : (
          <>
          <MobileShell
            tab={tab}
            navigate={navigate}
            mobileLayout="classic"
            onKeyboardHelp={() => setKeyboardHelpOpen(true)}
            homeGate={homeGate}
            header={showShellHeader ? mobileShellHeader : null}
            subNav={shellSubNav}
            subTab={shellSubTab}
            onSubTab={shellSubTabSetter}
          >
          {compactShellViews}
          {hubGate}
          </MobileShell>
          </>
        )}
        </div>
        <KeyboardHelp open={keyboardHelpOpen} onClose={() => setKeyboardHelpOpen(false)} />
        </div>
        </ErrorBoundary>
      )
}
