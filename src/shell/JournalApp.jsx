import Journal from '@view/journal'

export default function JournalApp({ onOpenSession, onNavigateShell, runtimeDate, onRuntimeDateChange }) {
  // Journal→Fitness: immer Direkt-Session (ohne Sidebar-SessionGate).
  function navigateFromJournal(id, subTab = null) {
    if (id === 'fitness' && !subTab) {
      onOpenSession?.(runtimeDate)
      return
    }
    onNavigateShell?.(id, subTab)
  }

  return (
    <div className="p-4 sm:p-8 lg:p-12 max-w-[1600px] mx-auto">
      <Journal
        embedded
        onOpenSession={onOpenSession}
        onNavigateShell={navigateFromJournal}
        date={runtimeDate}
        onDateChange={onRuntimeDateChange}
      />
    </div>
  )
}
