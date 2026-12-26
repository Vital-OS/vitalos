import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const script = join(dirname(fileURLToPath(import.meta.url)), 'vos-vercel-install.sh')

function git(cwd, args) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'vos-test',
      GIT_AUTHOR_EMAIL: 'vos-test@example.com',
      GIT_COMMITTER_NAME: 'vos-test',
      GIT_COMMITTER_EMAIL: 'vos-test@example.com',
    },
  })
}

test('uninitialized non-empty submodule directories are cleared before clone', () => {
  const root = mkdtempSync(join(tmpdir(), 'vos-vercel-install-'))
  const remote = join(root, 'remote')
  const parent = join(root, 'parent')
  try {
    mkdirSync(remote)
    git(remote, ['init', '-b', 'master'])
    writeFileSync(join(remote, 'marker.txt'), 'from-remote\n')
    git(remote, ['add', 'marker.txt'])
    git(remote, ['commit', '-m', 'remote'])
    const sha = git(remote, ['rev-parse', 'HEAD']).trim()

    mkdirSync(parent)
    git(parent, ['init', '-b', 'master'])
    writeFileSync(join(parent, 'README'), 'parent\n')
    git(parent, ['add', 'README'])
    git(parent, ['commit', '-m', 'parent'])
    writeFileSync(
      join(parent, '.gitmodules'),
      [
        '[submodule "fitness-dev"]',
        '\tpath = src/apps/fitness',
        `\turl = ${remote}`,
        '[submodule "kept"]',
        '\tpath = apps/kept',
        `\turl = ${remote}`,
        '[submodule "fuel-dev"]',
        '\tpath = src/apps/fuel',
        `\turl = ${remote}`,
        '',
      ].join('\n'),
    )
    git(parent, ['add', '.gitmodules'])
    git(parent, ['update-index', '--add', '--cacheinfo', `160000,${sha},src/apps/fitness`])
    git(parent, ['update-index', '--add', '--cacheinfo', `160000,${sha},apps/kept`])
    git(parent, ['update-index', '--add', '--cacheinfo', `160000,${sha},src/apps/fuel`])
    git(parent, ['commit', '-m', 'gitlinks'])
    git(parent, ['config', 'protocol.file.allow', 'always'])

    mkdirSync(join(parent, 'src/apps/fitness'), { recursive: true })
    writeFileSync(join(parent, 'src/apps/fitness/cached.txt'), 'from-cache\n')
    mkdirSync(join(parent, 'src/apps/fuel'), { recursive: true })
    git(parent, ['-c', 'protocol.file.allow=always', 'submodule', 'update', '--init', '--', 'apps/kept'])
    writeFileSync(join(parent, 'apps/kept/local-extra.txt'), 'keep-me\n')

    let failure = ''
    try {
      git(parent, ['-c', 'protocol.file.allow=always', 'submodule', 'update', '--init', '--', 'src/apps/fitness'])
    } catch (error) {
      failure = `${error.stdout || ''}\n${error.stderr || ''}`
    }
    assert.match(failure, /already exists and is not an empty directory/)
    assert.match(failure, /a second time, aborting/)
    assert.equal(readFileSync(join(parent, 'src/apps/fitness/cached.txt'), 'utf8'), 'from-cache\n')

    const clearedRun = spawnSync('bash', [script, '--clear-stale-submodules'], {
      cwd: parent,
      encoding: 'utf8',
    })
    assert.equal(clearedRun.status, 0, clearedRun.stderr)
    const cleared = `${clearedRun.stdout}\n${clearedRun.stderr}`
    assert.match(cleared, /removing uninitialized submodule directory src\/apps\/fitness/)
    assert.doesNotMatch(cleared, /apps\/kept/)
    assert.doesNotMatch(cleared, /apps\/fuel/)
    assert.equal(existsSync(join(parent, 'src/apps/fitness')), false)
    assert.equal(existsSync(join(parent, 'src/apps/fuel')), true)
    assert.equal(readFileSync(join(parent, 'apps/kept/marker.txt'), 'utf8'), 'from-remote\n')
    assert.equal(readFileSync(join(parent, 'apps/kept/local-extra.txt'), 'utf8'), 'keep-me\n')

    git(parent, ['-c', 'protocol.file.allow=always', 'submodule', 'update', '--init', '--', 'src/apps/fitness'])
    assert.equal(readFileSync(join(parent, 'src/apps/fitness/marker.txt'), 'utf8'), 'from-remote\n')
    assert.equal(existsSync(join(parent, 'src/apps/fitness/cached.txt')), false)

    execFileSync('bash', [script, '--clear-stale-submodules'], { cwd: parent })
    assert.equal(readFileSync(join(parent, 'src/apps/fitness/marker.txt'), 'utf8'), 'from-remote\n')
    assert.equal(readFileSync(join(parent, 'apps/kept/local-extra.txt'), 'utf8'), 'keep-me\n')
    assert.equal(existsSync(join(parent, 'src/apps/fuel')), true)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
