import { useCallback, useEffect, useMemo, useState } from 'react'
import Session from '@view/session/index.jsx'
import CoreSkillsApp from './CoreSkillsApp.jsx'
import {
  ensureSkillsDesignFonts,
  resolveSkillsDesignTheme,
  skillsDesignCssVars,
} from './skillsDesignTheme.js'
import './fitness-session-gate.css'

/**
 * Sidebar-„Fitness“ (Tab skills): design-gestyltes SessionGate über der Session.
 * Journal→fitness bleibt der Direktweg ohne Gate-Zwang (FitnessApp).
 * Skills/6Pack weiter über Gate-Hub → CoreSkillsApp.
 */
export default function FitnessSessionGateApp({
  user,
  skillsRoute = '',
  onSkillsRoute,
  onNavigate,
  sessionDate,
  sessionDraft,
  onOpenSession,
  onRuntimeDateChange,
  recentDays,
  coverageThreshold,
  enablePush,
}) {
  const theme = useMemo(() => resolveSkillsDesignTheme(), [])
  const [gateAutoOpenFlag, setGateAutoOpenFlag] = useState(() => (skillsRoute ? null : 'hub'))
  const [sessionSubTab, setSessionSubTab] = useState(null)
  const [coreRoute, setCoreRoute] = useState(() => {
    if (!skillsRoute) return null
    if (skillsRoute === 'sixpack' || skillsRoute.startsWith('sixpack/')) return skillsRoute
    if (skillsRoute === 'timer' || skillsRoute.startsWith('timer/')) {
      return skillsRoute.replace(/^timer/, 'sixpack')
    }
    return skillsRoute
  })

  useEffect(() => {
    ensureSkillsDesignFonts(theme)
  }, [theme])

  useEffect(() => {
    if (!skillsRoute) return
    if (skillsRoute === 'timer' || skillsRoute.startsWith('timer/')) {
      setCoreRoute(skillsRoute.replace(/^timer/, 'sixpack'))
      return
    }
    setCoreRoute(skillsRoute)
  }, [skillsRoute])

  const consumeGateFlag = useCallback(() => setGateAutoOpenFlag(null), [])

  const handleSubNav = useCallback((id) => {
    if (!id) return
    if (id === 'skills' || id.startsWith('skills/')) {
      const route = id === 'skills' ? '' : id.replace(/^skills\/?/, '')
      setCoreRoute(route)
      onSkillsRoute?.(route)
      return
    }
    if (id === 'timer' || id.startsWith('timer/')) {
      const route = id === 'timer' ? 'sixpack' : id.replace(/^timer/, 'sixpack')
      setCoreRoute(route)
      onSkillsRoute?.(route.startsWith('sixpack') ? route : `sixpack/${route}`)
      return
    }
    if (id === 'today' || id === 'session') {
      setSessionSubTab(null)
      return
    }
    setSessionSubTab(id)
  }, [onSkillsRoute])

  if (coreRoute != null) {
    return (
      <CoreSkillsApp
        user={user}
        initialRoute={coreRoute}
        onRouteChange={(next) => {
          setCoreRoute(next)
          onSkillsRoute?.(next)
        }}
        onNavigate={(id, child) => {
          if (id === 'fitness' || id === 'skills') {
            setCoreRoute(null)
            onSkillsRoute?.('')
            if (child && child !== 'session' && child !== 'today') setSessionSubTab(child)
            else setSessionSubTab(null)
            setGateAutoOpenFlag('hub')
            return
          }
          onNavigate?.(id, child)
        }}
        enablePush={enablePush}
      />
    )
  }

  return (
    <div
      className="vos-fitness-session-gate"
      data-skills-design={theme.id}
      style={skillsDesignCssVars(theme)}
    >
      <div className="relative mx-auto max-w-[1600px] p-4 pb-20 sm:p-10">
        <Session
          key={sessionDate || 'today'}
          initialDate={sessionDate}
          initialDraft={sessionDraft}
          onOpenSession={onOpenSession}
          shell
          recentDays={recentDays}
          coverageThreshold={coverageThreshold}
          subTab={sessionSubTab}
          onDateChange={onRuntimeDateChange}
          onSubNav={handleSubNav}
          gateAutoOpenFlag={gateAutoOpenFlag}
          onGateAutoOpenConsumed={consumeGateFlag}
          skillsDesign={theme.id}
        />
      </div>
    </div>
  )
}
