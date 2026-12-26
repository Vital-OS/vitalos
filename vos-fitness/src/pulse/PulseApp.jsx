import { useEffect, useRef, useState } from 'react'
import { useUser } from '@fitness/contexts/UserContext'
import { getAllMuscles } from '@db'
import PulseLog from './PulseLog.jsx'
import AuthScreen from './AuthScreen.jsx'
import PageBoundary from './PageBoundary.jsx'
import { MenuPage, SubPage, PAGES } from './Pages.jsx'
import useSwipe from './useSwipe.js'
import './pulse.css'

// Seite aus dem Hash (#/review) — leer = Pulse selbst, 'menu' = Mehr-Liste.
function pageFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '')
  if (id === 'verlauf' || id === 'history') return 'logbuch'
  return id === 'menu' || PAGES.some((p) => p.id === id) ? id : ''
}

/**
 * vos-fitness-Hülle um den Pulse-Kern: Login, Seiten (Hash-Routen) und Wischen.
 * Der Kern (PulseLog) bleibt beim Seitenwechsel gemountet (nur versteckt), damit
 * eine noch laufende Speicherung nicht mit veraltetem Stand überschrieben wird.
 */
export default function PulseApp() {
  const { user, authLoading, signIn, signInEmail, signUpEmail, signOut } = useUser()
  const [history, setHistory] = useState({ uid: null, sessions: [] })
  const [page, setPage] = useState(pageFromHash)
  const [sessionSelection, setSessionSelection] = useState({ uid: null, date: null })
  const currentUid = useRef(user?.uid || null)
  currentUid.current = user?.uid || null

  useEffect(() => {
    const onHash = () => setPage(pageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function go(id) {
    if (id !== 'training') setSessionSelection({ uid: user?.uid || null, date: null, draft: null })
    window.location.hash = id ? `/${id}` : ''
  }

  // Review/Verlauf öffnen einen Tag im Training-Editor (wie openSession in der Haupt-App).
  function openSession(date, draft = null) {
    setSessionSelection({ uid: user?.uid || null, date: date || null, draft })
    go('training')
  }

  // Die Haupt-App füllt beim Start den In-Memory-KB-Cache der Muskeln; ohne ihn
  // zeigen Review/Muskeln ungruppierte IDs.
  useEffect(() => {
    if (user) getAllMuscles().catch(() => {})
  }, [user])

  // Links wischen: Pulse → Mehr. Rechts wischen: eine Ebene zurück (wie der Pfeil).
  useSwipe({
    onLeft: () => { if (user && !page) go('menu') },
    onRight: () => { if (page) go(page === 'menu' ? '' : 'menu') },
  })

  if (authLoading) {
    return (
      <div className="pulse-root" style={{ display: 'grid', placeItems: 'center' }}>
        <div style={{ color: 'var(--dim)', fontWeight: 800, letterSpacing: '0.2em', fontSize: '0.7rem' }}>…</div>
      </div>
    )
  }

  if (!user) return <AuthScreen signIn={signIn} signInEmail={signInEmail} signUpEmail={signUpEmail} />

  return (
    <div className={`pulse-root${page ? ' pulse-root--page' : ''}`}>
      <PageBoundary key={`${user.uid}:${page}`} onBack={() => go('')}>
        {page === 'menu' && <MenuPage onOpen={go} onBack={() => go('')} />}
        {page && page !== 'menu' && (
          <SubPage id={page} onBack={() => go('menu')} onOpen={go} sessions={history.uid === user.uid ? history.sessions : []} signOut={signOut}
            sessionDate={sessionSelection.uid === user.uid ? sessionSelection.date : null} sessionDraft={sessionSelection.uid === user.uid ? sessionSelection.draft : null}
            onDateChange={(date) => setSessionSelection({ uid: user.uid, date, draft: null })} onOpenSession={openSession} />
        )}
      </PageBoundary>
      <div hidden={!!page}>
        <PageBoundary key={user.uid} onBack={() => go('')}>
          <PulseLog user={user} onOpenMore={() => go('menu')} onHistory={(sessions) => {
            if (currentUid.current === user.uid) setHistory({ uid: user.uid, sessions })
          }} />
        </PageBoundary>
      </div>
    </div>
  )
}
