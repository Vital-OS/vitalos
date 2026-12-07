// Firebase CLI login is reused in memory; no credentials are printed or copied.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function planDomains(domains, { add = [], previewUrls = null, productionDomains = [], now = Date.now() } = {}) {
  if (!Array.isArray(domains) || domains.some((d) => typeof d !== 'string'))
    throw new Error('Invalid authorized-domain list')
  if (add.some((d) => !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(d)))
    throw new Error('Use exact domains without protocol, path or wildcard')
  const active =
    previewUrls &&
    new Set(
      previewUrls
        .filter((c) => c.url && (!c.expireTime || !(Date.parse(c.expireTime) <= now)))
        .map((c) => new URL(c.url).hostname),
    )
  const remove = domains.filter(
    (d) => active && /^[a-z0-9-]+--[a-z0-9-]+\.web\.app$/.test(d) && !active.has(d) && !productionDomains.includes(d),
  )
  const next = [...new Set([...domains.filter((d) => !remove.includes(d)), ...add])]
  return { before: domains.length, after: next.length, add: next.filter((d) => !domains.includes(d)), remove, next }
}

async function run(args) {
  let project,
    apply = false,
    prune = false
  const add = []
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--project') project = args[++i]
    else if (args[i] === '--add') add.push(args[++i])
    else if (args[i] === '--prune-expired-previews') prune = true
    else if (args[i] === '--apply') apply = true
    else throw new Error(`Unknown option: ${args[i]}`)
  }
  if (!['fitness-aos', 'vitalos-prod'].includes(project))
    throw new Error('Explicit --project fitness-aos|vitalos-prod required')
  const cli = realpathSync(execFileSync('sh', ['-c', 'command -v firebase'], { encoding: 'utf8' }).trim())
  const auth = createRequire(import.meta.url)(resolve(dirname(cli), '../auth.js'))
  const account = auth.getGlobalDefaultAccount()
  if (!account?.tokens?.refresh_token) throw new Error('Firebase CLI login required')
  let credentials
  try {
    credentials = await auth.getAccessToken(account.tokens.refresh_token, [
      'https://www.googleapis.com/auth/cloud-platform',
    ])
  } catch {
    throw new Error('Firebase CLI credentials unavailable')
  }
  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(30000),
      headers: {
        Authorization: `Bearer ${credentials.access_token}`,
        'Content-Type': 'application/json',
      },
    })
    if (!response.ok) throw new Error(`Firebase API HTTP ${response.status}`)
    return response.json()
  }
  async function pages(url, field) {
    const values = []
    let next = ''
    do {
      const data = await request(url + (next ? `&pageToken=${encodeURIComponent(next)}` : ''))
      values.push(...(data[field] || []))
      next = data.nextPageToken || ''
    } while (next)
    return values
  }
  const configUrl = `https://identitytoolkit.googleapis.com/admin/v2/projects/${project}/config`
  let previewUrls = null
  let productionDomains = []
  if (prune) {
    const sites = await pages(
      `https://firebasehosting.googleapis.com/v1beta1/projects/${project}/sites?pageSize=100`,
      'sites',
    )
    productionDomains = sites.map((site) => `${site.name.split('/').at(-1)}.web.app`)
    previewUrls = []
    // Fail the entire plan if any Hosting listing fails. Missing permission is never evidence of expiry.
    for (const site of sites)
      previewUrls.push(
        ...(await pages(
          `https://firebasehosting.googleapis.com/v1beta1/${site.name}/channels?pageSize=100`,
          'channels',
        )),
      )
  }
  const config = await request(configUrl)
  const plan = planDomains(config.authorizedDomains, { add, previewUrls, productionDomains })
  const { next, ...summary } = plan
  if (apply && (plan.add.length || plan.remove.length)) {
    // Abort on concurrent changes instead of overwriting another operator's additions.
    const current = await request(configUrl)
    if (JSON.stringify(current.authorizedDomains) !== JSON.stringify(config.authorizedDomains))
      throw new Error('Authorized domains changed concurrently; rerun')
    await request(configUrl + '?updateMask=authorizedDomains', {
      method: 'PATCH',
      body: JSON.stringify({ authorizedDomains: next }),
    })
    const verified = await request(configUrl)
    if (
      next.some((d) => !verified.authorizedDomains.includes(d)) ||
      plan.remove.some((d) => verified.authorizedDomains.includes(d))
    )
      throw new Error('Domain verification failed')
  }
  console.log(JSON.stringify({ project, applied: apply, ...summary }, null, 2))
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
