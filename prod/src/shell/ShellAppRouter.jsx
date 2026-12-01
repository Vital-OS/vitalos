import FitnessApp from './FitnessApp.jsx'
import CoreSkillsApp from './CoreSkillsApp.jsx'
import FitnessSessionGateApp from './FitnessSessionGateApp.jsx'
import FuelWrapper from './FuelWrapper.jsx'
import HabitsApp from './HabitsApp.jsx'
import DoorApp from './DoorApp.jsx'
import GameApp from './GameApp.jsx'
import JournalApp from './JournalApp.jsx'
import RelaxApp from './RelaxApp.jsx'
import CoachApp from './CoachApp.jsx'
import { STORE_BUILD, VALID_TABS } from './NavigationItems.js'
import SettingsApp from './SettingsApp.jsx'
import { HomeFitnessGate } from './HomeGates.jsx'
import { FuelFrontdoorScreen, FUEL_FRONTDOOR_KEYS } from './FuelFrontdoors.jsx'

export default function ShellAppRouter({ tab, skillsRoute, setSkillsRoute, fitnessProps, fuelTab, setFuelTab, relaxTab, setRelaxTab, doorTab, setDoorTab, gameTab, setGameTab, homeGate, onHomeGateSelect, onHomeGateDismiss, user, settingsProps, openSession, compact, muscleLanguage, taxonomy, runtimeDate, onRuntimeDateChange, navigate, edition }) {
  return (
    <>
      {tab === 'home' && (
        <div className="relative min-h-[100dvh]">
          <JournalApp user={user} onOpenSession={openSession} onNavigateShell={navigate} runtimeDate={runtimeDate} onRuntimeDateChange={onRuntimeDateChange} edition={edition} />
          {homeGate === 'fitness' && <HomeFitnessGate onSelect={onHomeGateSelect} onDismiss={onHomeGateDismiss} />}
        </div>
      )}
      {tab === 'fitness' && <FitnessApp {...fitnessProps} user={user} />}
      {tab === 'sixpack' && <CoreSkillsApp user={user} initialRoute="sixpack" onNavigate={navigate} />}
      {tab === 'skills' && (
        <FitnessSessionGateApp
          user={user}
          skillsRoute={skillsRoute}
          onSkillsRoute={setSkillsRoute}
          onNavigate={navigate}
          sessionDate={fitnessProps?.sessionDate}
          sessionDraft={fitnessProps?.sessionDraft}
          onOpenSession={openSession}
          onRuntimeDateChange={onRuntimeDateChange}
          recentDays={fitnessProps?.recentDays}
          coverageThreshold={fitnessProps?.coverageThreshold}
        />
      )}
      {tab === 'fuel' && FUEL_FRONTDOOR_KEYS.has(fuelTab) && <FuelFrontdoorScreen frontdoorKey={fuelTab} navigate={navigate} />}
      {tab === 'fuel' && !FUEL_FRONTDOOR_KEYS.has(fuelTab) && <FuelWrapper user={user} subTab={fuelTab} onSubTab={setFuelTab} onNavigateShell={navigate} embedded />}
      {tab === 'journal' && <JournalApp user={user} onOpenSession={openSession} onNavigateShell={navigate} runtimeDate={runtimeDate} onRuntimeDateChange={onRuntimeDateChange} edition={edition} />}
      {tab === 'habits' && <HabitsApp key={user?.uid || 'guest'} user={user} runtimeDate={runtimeDate} onRuntimeDateChange={onRuntimeDateChange} onNavigateShell={navigate} onOpenSession={openSession} />}
      {tab === 'door' && VALID_TABS.has('door') && <DoorApp user={user} subTab={doorTab} onSubTab={setDoorTab} />}
      {tab === 'game' && VALID_TABS.has('game') && <GameApp user={user} subTab={gameTab} onSubTab={setGameTab} />}
      {tab === 'relax' && <RelaxApp subTab={relaxTab} onSubTab={setRelaxTab} onOpenSession={openSession} runtimeDate={runtimeDate} onRuntimeDateChange={onRuntimeDateChange} />}
      {tab === 'settings' && <SettingsApp {...settingsProps} compact={compact} />}
      {tab === 'coach' && !STORE_BUILD && <div className={`${compact ? 'p-4' : 'p-4 sm:p-8 lg:p-12'} max-w-[1600px] mx-auto`}><CoachApp /></div>}
    </>
  )
}
