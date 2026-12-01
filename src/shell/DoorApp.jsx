import { shellQueryClient } from './queryClient.js'
import { QueryClientProvider } from '@tanstack/react-query'
import DoorV2 from '@view/door2'

// Shell-Door-Tab = Door v2 (Raster), dieselbe Familie wie Game.
// Door v1 (@view/door) bleibt für Standalone-/Hash-Pfade im Journal.
export default function DoorApp({ user, subTab, onSubTab }) {
  return (
    <QueryClientProvider client={shellQueryClient}>
      <DoorV2
        embedded
        user={user}
        mode={subTab || 'potential'}
        onModeChange={(phase) => onSubTab?.(phase)}
      />
    </QueryClientProvider>
  )
}
