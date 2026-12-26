import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim()
}

function submodulePaths() {
  return git(['config', '-f', '.gitmodules', '--get-regexp', '^submodule\\..*\\.path$'])
    .split('\n')
    .map((line) => line.split(/\s+/)[1])
}

function treeMode(path) {
  const line = git(['ls-tree', 'HEAD', '--', path])
  return line ? line.split(/\s+/)[0] : ''
}

test('app gitlinks and downstream sources stay directly under src/apps/', async () => {
  const paths = submodulePaths()
  const workspace = readFileSync('pnpm-workspace.yaml', 'utf8')
  const lock = readFileSync('pnpm-lock.yaml', 'utf8')
  for (const path of paths) {
    if (!path.startsWith('src/apps/')) continue
    assert.match(path, /^src\/apps\/[^/]+$/, 'App gitlinks belong directly under src/apps/ without suffixes')
    assert(!/-app$|-dev$/.test(path), `Unexpected checkout suffix: ${path}`)
    assert.equal(treeMode(path), '160000', `${path} is not a committed gitlink`)
    assert(existsSync(resolve(path, '.git')), `Uninitialized app: ${path}`)
    assert(workspace.includes(`"${path}"`), `Missing workspace: ${path}`)
    assert(lock.includes(`  ${path}:`), `Missing lockfile importer: ${path}`)
  }

  for (const name of readdirSync('src/apps')) {
    const path = `src/apps/${name}`
    if (!existsSync(resolve(path, '.vos-source'))) continue
    assert(!paths.includes(path), `${path} is both a downstream source and a gitlink`)
    assert.equal(treeMode(path), '040000', `${path} downstream source must be a regular tree`)
    assert(!existsSync(resolve(path, '.git')), `${path} downstream source must stay in the meta repo`)
    assert.equal(treeMode(`${path}/.vos-source`), '100644', `${path}/.vos-source is not committed`)
    assert(workspace.includes(`"${path}"`), `Missing workspace: ${path}`)
    assert(lock.includes(`  ${path}:`), `Missing lockfile importer: ${path}`)
  }

  assert(!existsSync('src/shell/shell'), 'Do not reintroduce a Shell directory inside src/shell')
  assert(existsSync('src/shell/main.jsx'))
  assert(readFileSync('index.html', 'utf8').includes('/src/shell/main.jsx'))
  const entries = git(['ls-files', '-s']).split('\n')
  for (const entry of entries) {
    if (!entry.startsWith('120000 ')) continue
    const file = entry.split('\t')[1]
    if (!/^(src\/shell|prod\/src)\/components\//.test(file)) continue
    const target = realpathSync(file) // Throws for broken old-checkout symlinks.
    assert(target.startsWith(`${resolve('src/apps')}/`), `Shared component escapes app owners: ${file}`)
  }
})
