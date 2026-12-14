import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const VITALOS_ROOT = `${__dirname}/../..`

// The Meta repo owns the layout; standalone app repos retain their own paths.
const FITNESS = `${VITALOS_ROOT}/src/apps/fitness`
const FUEL = `${VITALOS_ROOT}/src/apps/fuel`
const JOURNAL = `${VITALOS_ROOT}/src/apps/journal`
const HABITS  = `${JOURNAL}/apps/habits`
const LEARN   = FITNESS
const RELAX = `${VITALOS_ROOT}/src/apps/relax`

// SSOT für alle Cross-App-Aliase (Sub-Repo A importiert Code aus Sub-Repo B).
// Wird als npm-Workspace-Package in ~/vitalos symlinked — nur erreichbar,
// wenn der aufrufende vite.config.js unter vitalos genestet ist (Submodule
// oder Meta-Repo-Checkout in der CI). Standalone-Checkouts (~/dev/fitness-dev
// ohne vitalos-Parent) sehen dieses Package gar nicht und fallen in ihrem
// eigenen vite.config.js auf die alte siblingDir()/resolveSibling()-Logik
// zurück.
export function crossAppAliases() {
  // Reihenfolge ist bewusst: Vite matched Alias-Keys per startsWith()+Slash-
  // Grenze in Objekt-Reihenfolge — das erste treffende Match gewinnt. Ein
  // zusammengesetzter Key wie '@fitness/components' matcht auch gegen den
  // kürzeren Key '@fitness' (Slash-Grenze erfüllt), deshalb müssen alle
  // spezifischeren '@x/y'- und '@x-db'-artigen Keys VOR dem kurzen '@x'-Key
  // stehen, sonst gewinnt der falsche (kürzere) Alias.
  return {
    '@vos-shell-ui': `${VITALOS_ROOT}/packages/mini-app-shell/react`,
    '@fitness/components': `${FITNESS}/src/components`,
    '@fitness/constants':  `${FITNESS}/src/constants`,
    '@fitness/lib':        `${FITNESS}/src/lib`,
    '@fitness/hooks':      `${FITNESS}/src/hooks`,
    '@fitness-db':         `${FITNESS}/src/lib/db`,
    '@fitness':            FITNESS,
    '@fuel-db':            `${FUEL}/src/client/lib/db`,
    '@fuel-views':         `${FUEL}/src/client/views`,
    '@fuel':               `${FUEL}/src/client`,
    '@journal-db':         `${JOURNAL}/src/db/index.js`,
    '@journal':            `${JOURNAL}/src`,
    '@habits-db':          `${HABITS}/src/db`,
    '@habits':             `${HABITS}/src`,
    '@relax-db':           `${RELAX}/src/lib/db`,
    '@relax':              `${RELAX}/src`,
    '@learn':              `${LEARN}/src`,
  }
}
