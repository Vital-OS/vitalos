// Vercel ignoreCommand for vos-shell.
// Exit 0 skips the build. Exit 1 continues it.
//
// Git deploys are already limited to master in vercel.json. This only
// looks at master commits whose parent diff is submodule gitlinks and
// skips the build when those pins do not touch shell sources
// (src, public, package manifests, Vite/Tailwind config, 6pack, habits).
// Docs, CI, and native project files do not. Unknown files and a failed
// GitHub compare still build.

import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

export const SHELL_GITLINKS = [
  'src/apps/fitness',
  'src/apps/fuel',
  'src/apps/journal',
  'src/apps/relax',
  'src/apps/plan',
]

const COMPARE_FILE_CAP = 300

export function githubRepoFromUrl(url) {
  const match = String(url).trim().match(/github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?$/)
  if (!match) return null
  return `${match[1]}/${match[2]}`
}

export function fileAffectsShell(file) {
  const path = String(file).replaceAll('\\', '/').replace(/^\.\//, '')
  if (path.startsWith('.github/') || path.startsWith('docs/')) return false
  if (path.startsWith('android/') || path.startsWith('ios/') || path.startsWith('fastlane/')) return false
  if (path.startsWith('.firebase/')) return false
  if (/\.(md|mdx|markdown|txt)$/i.test(path)) return false
  return true
}

export function parentDiffIsPinOnly(files) {
  return files.length > 0 && files.every((file) => SHELL_GITLINKS.includes(file))
}

// submoduleFiles entries are the files changed inside each moved gitlink.
// null means the compare was missing or truncated: build.
export function shouldSkipBuild({ parentFiles, submoduleFiles }) {
  if (!parentDiffIsPinOnly(parentFiles)) return false
  if (!Array.isArray(submoduleFiles) || submoduleFiles.length !== parentFiles.length) return false
  for (const files of submoduleFiles) {
    if (!Array.isArray(files) || files.length >= COMPARE_FILE_CAP) return false
    if (files.some(fileAffectsShell)) return false
  }
  return true
}

function git(args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
}

function submoduleRepos() {
  const repos = new Map()
  const lines = git(['config', '-f', '.gitmodules', '--get-regexp', '^submodule\\..*\\.(path|url)$']).split('\n')
  const pending = new Map()
  for (const line of lines) {
    const match = line.match(/^submodule\.(.+)\.(path|url)\s+(.+)$/)
    if (!match) continue
    const [, name, key, value] = match
    const entry = pending.get(name) || {}
    entry[key] = value
    pending.set(name, entry)
  }
  for (const entry of pending.values()) {
    if (!entry.path || !entry.url) continue
    const repo = githubRepoFromUrl(entry.url)
    if (repo) repos.set(entry.path, repo)
  }
  return repos
}

export function filesFromCompare(data) {
  if (!data || (data.status !== 'ahead' && data.status !== 'identical')) return null
  if (!Array.isArray(data.files)) return null
  if (data.files.length >= COMPARE_FILE_CAP) return null
  return data.files.map((file) => file.filename).filter(Boolean)
}

async function compareFiles(repo, base, head) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'vos-vercel-ignore',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  const token = process.env.GH_SUBMODULE_TOKEN || process.env.GITHUB_TOKEN || ''
  if (token) headers.Authorization = `Bearer ${token}`
  // GitHub's compare route is three-dot. Two-dot returns 404.
  // "ahead" is the new pin's own changes. "behind" and "diverged"
  // hide the other side of the tree diff, so those builds stay on.
  const response = await fetch(`https://api.github.com/repos/${repo}/compare/${base}...${head}`, { headers })
  if (!response.ok) return null
  return filesFromCompare(await response.json())
}

function previousCommitAvailable(previous) {
  try {
    git(['cat-file', '-e', `${previous}^{commit}`])
    return true
  } catch {
    try {
      git(['fetch', '--depth=1', 'origin', previous])
      git(['cat-file', '-e', `${previous}^{commit}`])
      return true
    } catch {
      return false
    }
  }
}

export async function decideSkip() {
  const previous = process.env.VERCEL_GIT_PREVIOUS_SHA || ''
  const head = process.env.VERCEL_GIT_COMMIT_SHA || 'HEAD'
  if (!previous || /^0+$/.test(previous)) return { skip: false, reason: 'no previous deployment' }
  if (!previousCommitAvailable(previous)) return { skip: false, reason: 'previous SHA not in clone' }

  let parentFiles
  try {
    parentFiles = git(['diff', '--name-only', previous, head]).split('\n').filter(Boolean)
  } catch {
    return { skip: false, reason: 'git diff failed' }
  }
  if (parentFiles.length === 0) return { skip: true, reason: 'no file changes since the last deployment' }
  if (!parentDiffIsPinOnly(parentFiles)) return { skip: false, reason: 'change outside submodule pins' }

  const repos = submoduleRepos()
  const submoduleFiles = []
  for (const path of parentFiles) {
    let oldSha
    let newSha
    try {
      oldSha = git(['rev-parse', `${previous}:${path}`])
      newSha = git(['rev-parse', `${head}:${path}`])
    } catch {
      return { skip: false, reason: `could not read gitlink ${path}` }
    }
    if (oldSha === newSha) {
      submoduleFiles.push([])
      continue
    }
    const repo = repos.get(path)
    if (!repo) return { skip: false, reason: `no GitHub repo for ${path}` }
    const files = await compareFiles(repo, oldSha, newSha)
    if (!files) return { skip: false, reason: `could not compare ${repo}` }
    submoduleFiles.push(files)
  }

  if (shouldSkipBuild({ parentFiles, submoduleFiles })) {
    return { skip: true, reason: 'pin diff does not touch shell sources' }
  }
  return { skip: false, reason: 'pin diff touches shell sources' }
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirect) {
  decideSkip()
    .then(({ skip, reason }) => {
      console.log(`vos-vercel-ignore: ${skip ? 'skip' : 'build'} (${reason})`)
      process.exit(skip ? 0 : 1)
    })
    .catch((error) => {
      console.log(`vos-vercel-ignore: build (${error instanceof Error ? error.message : error})`)
      process.exit(1)
    })
}
