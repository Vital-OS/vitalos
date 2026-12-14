// Shell integration: Plan owns Training, 6Pack and Skills; Fitness owns shared runtime/context.
import { dirname, isAbsolute, relative, resolve, sep } from 'path'
import { existsSync, statSync, readFileSync } from 'fs'

// Root is the pinned Fitness checkout. Plan is its sibling owner of all training sources.
function firstExisting(root, siblings) {
  for (const name of siblings) {
    const dir = resolve(root, '..', name)
    if (existsSync(dir)) return dir
  }
  return null
}

export function miniAppSubmodulePlugin(root) {
  const planRoot = firstExisting(root, ['plan', 'plan-app', 'plan-dev'])
  const sixpackRoot = planRoot && resolve(planRoot, 'training/6pack')
  // Skills is owned by the shared 6Pack source, never the legacy Skills repo.
  const skillsRoot = sixpackRoot ? resolve(sixpackRoot, 'skills') : null

  const maps = [
    planRoot && {
      local: resolve(root, 'src/views/Plan'),
      source: resolve(planRoot, 'src/views/Plan'),
    },
    sixpackRoot && {
      local: resolve(root, 'src/views/SixPack'),
      source: sixpackRoot,
    },
    skillsRoot && {
      local: resolve(root, 'src/views/Skills'),
      source: skillsRoot,
    },
    sixpackRoot && { local: resolve(root, 'training/6pack'), source: sixpackRoot },
  ].filter(Boolean)

  const neighborRoots = [planRoot, sixpackRoot, skillsRoot].filter(Boolean)

  return {
    name: 'vitalos-plan-training-source',
    enforce: 'pre',
    // CSS-/Asset-Importe der Mini-Apps ohne feste Relativpfade: `@import "@vos-6pack/sixpack.css"`
    // (postcss-import löst sie über resolve.alias auf, resolveId-Hooks sehen sie nicht).
    config() {
      const alias = []
      if (sixpackRoot) alias.push({ find: /^@vos-6pack\//, replacement: `${sixpackRoot}/` })
      if (skillsRoot) alias.push({ find: /^@vos-skills\//, replacement: `${skillsRoot}/` })
      if (planRoot) alias.push({ find: /^@vos-plan\//, replacement: `${planRoot}/` })
      return { resolve: { alias } }
    },
    generateBundle() {
      // Reject accidental imports from retired repos or Fitness's historical training copy.
      for (const id of this.getModuleIds()) {
        const path = id.split('?')[0]
        const retired = ['learn-app', '6pack-app', 'skills-app'].map(name => resolve(root, '..', name))
        retired.push(resolve(root, 'training/6pack'))
        if (retired.some(dir => path.startsWith(`${dir}${sep}`))) {
          this.error(`Retired app source in bundle: ${id}`)
        }
      }
      const worker = sixpackRoot && resolve(sixpackRoot, 'videoOfflineSW.js')
      this.emitFile({
        type: 'asset', fileName: 'video-offline-sw.js',
        source: worker && existsSync(worker) ? readFileSync(worker, 'utf8') : '// This build has no shared exercise-video worker.\n',
      })
    },
    async resolveId(source, importer) {
      if (!importer || importer.startsWith('\0')) return null
      const request = source.split('?')[0]
      const importerPath = importer.split('?')[0]

      // Pakete der Mini-App-Quellen kommen aus dem node_modules von `root` (eine
      // Instanz von react, recharts, firebase …), nicht aus dem des Nachbar-Checkouts:
      // dort fehlen sie oder liegen doppelt vor.
      if (!request.startsWith('.') && !isAbsolute(request)) {
        if (
          !importerPath.includes(`${sep}node_modules${sep}`) &&
          neighborRoots.some((dir) => importerPath.startsWith(`${dir}${sep}`))
        ) {
          const hit = await this.resolve(source, resolve(root, 'package.json'), { skipSelf: true })
          if (hit) return hit
        }
        return null
      }

      const target = isAbsolute(request)
        ? request
        : resolve(dirname(importerPath), request)

      // Fuel keeps standalone relative re-exports to its sibling backend.
      // Pins live under <repo>/src/apps (historically <repo>/apps). The shared
      // backend checkout stays at the repository root, so src/apps needs two
      // parent steps and a bare apps/ directory needs one.
      const appsRoot = resolve(root, '..')
      if (appsRoot.endsWith(`${sep}apps`)) {
        const mirrored = resolve(appsRoot, 'backend')
        if (target.startsWith(`${mirrored}${sep}`)) {
          const repoRoot = dirname(appsRoot).endsWith(`${sep}src`)
            ? dirname(dirname(appsRoot))
            : dirname(appsRoot)
          return resolve(repoRoot, 'backend', relative(mirrored, target))
        }
      }

      // Der Plan-Checkout bringt ein eigenes, abweichendes Fitness-Gerüst mit
      // (contexts, lib, components, hooks …). Importe daraus gehören zu den
      // Fitness-Gegenstücken, sonst entstehen zwei UserContext-Instanzen und der
      // Plan-Tab bricht ohne Provider ab.
      if (planRoot) {
        const planSrc = resolve(planRoot, 'src')
        const planViews = resolve(planSrc, 'views/Plan')
        if (importerPath.startsWith(`${planViews}${sep}`)) {
          const rel = relative(planSrc, target)
          if (rel && !rel.startsWith('..') && !isAbsolute(rel) && !(target === planViews || target.startsWith(`${planViews}${sep}`))) {
            const own = resolve(root, 'src', rel)
            for (const candidate of [own, `${own}.js`, `${own}.jsx`, `${own}/index.js`, `${own}/index.jsx`]) {
              if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
            }
          }
        }
      }

      for (const map of maps) {
        const pathFromView = relative(map.local, target)
        if (pathFromView === '..' || pathFromView.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) || isAbsolute(pathFromView)) continue
        const submoduleFile = resolve(map.source, pathFromView)
        if (existsSync(submoduleFile)) return submoduleFile
      }
      return null
    },
  }
}
