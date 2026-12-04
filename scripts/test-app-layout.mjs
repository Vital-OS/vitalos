import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'

const paths = execFileSync('git', ['config', '-f', '.gitmodules', '--get-regexp', '^submodule\\..*\\.path$'], {
  encoding: 'utf8',
})
  .trim()
  .split('\n')
  .map((line) => line.split(/\s+/)[1])
for (const path of paths) {
  assert.match(path, /^apps\/[^/]+$/, 'App gitlinks belong directly under apps/ without suffixes')
  assert(!/-app$|-dev$/.test(path), `Unexpected checkout suffix: ${path}`)
  assert(existsSync(resolve(path, '.git')), `Uninitialized app: ${path}`)
  assert(readFileSync('pnpm-workspace.yaml', 'utf8').includes(`"${path}"`), `Missing workspace: ${path}`)
  assert(readFileSync('pnpm-lock.yaml', 'utf8').includes(`  ${path}:`), `Missing lockfile importer: ${path}`)
}
assert(!existsSync('shell/src/shell'), 'Do not reintroduce a Shell directory inside shell/src')
assert(existsSync('shell/src/main.jsx'))
assert(readFileSync('index.html', 'utf8').includes('/shell/src/main.jsx'))
const entries = execFileSync('git', ['ls-files', '-s'], { encoding: 'utf8' }).split('\n')
for (const entry of entries) {
  if (!entry.startsWith('120000 ')) continue
  const file = entry.split('\t')[1]
  if (!/^(shell|prod)\/src\/components\//.test(file)) continue
  const target = realpathSync(file) // Throws for broken old-checkout symlinks.
  assert(target.startsWith(`${resolve('apps')}/`), `Shared component escapes app owners: ${file}`)
}
console.log('App layout: gitlinks, workspace importers, entry, shared symlinks and flat Shell passed.')
