import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import DoorV2 from '@view/door2'

// Shell-Door-Tab = Door v2 (Raster), dieselbe Familie wie Game.
// Door v1 (@view/door) bleibt für Standalone-/Hash-Pfade im Journal.
const qc = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
})

export default function DoorApp({ user, subTab, onSubTab }) {
  return (
    <QueryClientProvider client={qc}>
      <DoorV2
        embedded
        user={user}
        mode={subTab || 'potential'}
        onModeChange={(phase) => onSubTab?.(phase)}
      />
    </QueryClientProvider>
  )
}
