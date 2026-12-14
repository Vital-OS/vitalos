import assert from 'node:assert/strict'
import test from 'node:test'
import {
  fileAffectsShell,
  filesFromCompare,
  githubRepoFromUrl,
  parentDiffIsPinOnly,
  shouldSkipBuild,
} from './vos-vercel-ignore.mjs'

test('github remote urls map to owner/repo', () => {
  assert.equal(githubRepoFromUrl('git@github.com:Vital-OS/fitness-dev.git'), 'Vital-OS/fitness-dev')
  assert.equal(githubRepoFromUrl('https://github.com/Vital-OS/fuel-dev.git'), 'Vital-OS/fuel-dev')
  assert.equal(githubRepoFromUrl('https://github.com/Vital-OS/plan-dev'), 'Vital-OS/plan-dev')
  assert.equal(githubRepoFromUrl('not-a-github-url'), null)
})

test('shell sources build, docs and CI do not', () => {
  assert.equal(fileAffectsShell('src/views/Session/index.jsx'), true)
  assert.equal(fileAffectsShell('public/journal-messaging-sw.js'), true)
  assert.equal(fileAffectsShell('package.json'), true)
  assert.equal(fileAffectsShell('pnpm-lock.yaml'), true)
  assert.equal(fileAffectsShell('vite.config.js'), true)
  assert.equal(fileAffectsShell('tailwind.config.cjs'), true)
  assert.equal(fileAffectsShell('training/6pack/build-data.mjs'), true)
  assert.equal(fileAffectsShell('apps/habits/src/views/Habits/index.jsx'), true)
  assert.equal(fileAffectsShell('scripts/build-kb-data.mjs'), true)
  assert.equal(fileAffectsShell('.github/workflows/deploy.yml'), false)
  assert.equal(fileAffectsShell('docs/CONSOLIDATION.md'), false)
  assert.equal(fileAffectsShell('README.md'), false)
  assert.equal(fileAffectsShell('android/app/build.gradle'), false)
  assert.equal(fileAffectsShell('ios/App/App.xcodeproj'), false)
})

test('only the five app gitlinks count as a pin-only parent diff', () => {
  assert.equal(parentDiffIsPinOnly(['src/apps/relax']), true)
  assert.equal(parentDiffIsPinOnly(['src/apps/fitness', 'src/apps/plan']), true)
  assert.equal(parentDiffIsPinOnly(['src/apps/relax', 'pnpm-lock.yaml']), false)
  assert.equal(parentDiffIsPinOnly(['vercel.json']), false)
  assert.equal(parentDiffIsPinOnly([]), false)
})

test('compare payloads that are not a fast-forward stay on the build path', () => {
  assert.deepEqual(
    filesFromCompare({ status: 'ahead', files: [{ filename: '.github/workflows/check.yml' }] }),
    ['.github/workflows/check.yml'],
  )
  assert.deepEqual(filesFromCompare({ status: 'identical', files: [] }), [])
  assert.equal(filesFromCompare({ status: 'behind', files: [] }), null)
  assert.equal(filesFromCompare({ status: 'diverged', files: [{ filename: 'README.md' }] }), null)
  assert.equal(
    filesFromCompare({ status: 'ahead', files: Array.from({ length: 300 }, () => ({ filename: 'README.md' })) }),
    null,
  )
})

test('skip only when every pin diff stays off the shell', () => {
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/relax'],
      submoduleFiles: [['.github/workflows/preview.yml', 'docs/note.md']],
    }),
    true,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/fitness', 'src/apps/journal'],
      submoduleFiles: [['android/app/src/main/AndroidManifest.xml'], ['README.md']],
    }),
    true,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/relax'],
      submoduleFiles: [['.github/workflows/preview.yml', 'package.json']],
    }),
    false,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/fitness'],
      submoduleFiles: [['src/views/Session/index.jsx']],
    }),
    false,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/plan'],
      submoduleFiles: [['training/6pack/catalog/6pack/workout.yml']],
    }),
    false,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/relax', 'pnpm-lock.yaml'],
      submoduleFiles: [['.github/workflows/preview.yml']],
    }),
    false,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/relax'],
      submoduleFiles: [null],
    }),
    false,
  )
  assert.equal(
    shouldSkipBuild({
      parentFiles: ['src/apps/fitness'],
      submoduleFiles: [Array.from({ length: 300 }, (_, i) => `.github/file-${i}.yml`)],
    }),
    false,
  )
})
