import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { miniAppSubmodulePlugin } from '../packages/cross-app-aliases/mini-apps.mjs'
import { crossAppAliases } from '../packages/cross-app-aliases/index.mjs'

const fitness = resolve('src/apps/fitness')
const sixpack = resolve('src/apps/6pack')
const plugin = miniAppSubmodulePlugin(fitness)
const context = { resolve: async () => null }
for (const source of [
  'training/6pack/embed.jsx',
  'training/6pack/skills/embed.jsx',
  'src/views/SixPack/embed.jsx',
  'src/views/Skills/embed.jsx',
]) {
  const expected =
    source.endsWith('Skills/embed.jsx') || source.includes('/skills/')
      ? resolve(sixpack, 'skills/embed.jsx')
      : resolve(sixpack, 'embed.jsx')
  assert.equal(await plugin.resolveId.call(context, resolve(fitness, source), resolve('src/App.jsx')), expected)
}
assert.equal(
  await plugin.resolveId.call(
    context,
    '../../../../backend/fuel/src/shared/utils/utils.js',
    resolve(fitness, '../fuel/src/shared/utils/utils.js'),
  ),
  resolve('backend/fuel/src/shared/utils/utils.js'),
)
const aliases = plugin.config().resolve.alias
assert.equal(aliases.find((a) => a.find.test('@vos-skills/embed.jsx')).replacement, `${sixpack}/skills/`)
assert.equal(resolve(crossAppAliases()['@learn']), resolve(fitness, 'src'))
const modules = readFileSync('.gitmodules', 'utf8')
const workspace = readFileSync('pnpm-workspace.yaml', 'utf8')
for (const retired of ['learn-app', '6pack-app', 'skills-app']) {
  assert(!modules.includes(retired))
  assert(!workspace.includes(retired))
}
assert(workspace.includes('src/apps/6pack'))
const wrapper = readFileSync('prod/src/shell/CoreSkillsApp.jsx', 'utf8')
assert(wrapper.includes('src/apps/6pack/skills/embed.jsx'))
const pushWrapper = readFileSync('src/shell/sixpackPush.js', 'utf8')
assert(pushWrapper.includes('../apps/6pack/push.js'))
assert(!pushWrapper.includes('plan/training/6pack'))
assert(existsSync(resolve(fitness, 'src/views/Learn/index.jsx')))
assert(existsSync(resolve('src/apps/journal/apps/habits/src')))
// The production build must reject a hidden dependency on a retired checkout.
assert.throws(
  () =>
    plugin.generateBundle.call({
      getModuleIds: () => [resolve('src/apps/skills-app/embed.jsx')],
      error: (message) => {
        throw new Error(message)
      },
    }),
  /Retired app source/,
)
console.log('Consolidated sources: Plan, 6Pack/Skills, Learn/Fitness, Habits/Journal and retired-source guard passed.')
