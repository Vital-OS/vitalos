import test from 'node:test'
import assert from 'node:assert/strict'
import { planDomains } from './auth-domains.mjs'

test('removes only expired Hosting previews and retains all production/Vercel domains', () => {
  const old = [
    'localhost',
    'vos-fuel.web.app',
    'vos-fuel.firebaseapp.com',
    'vos-fuel.vercel.app',
    'vos-fuel--old-abc.web.app',
    'vos-fuel--active-xyz.web.app',
  ]
  const plan = planDomains(old, {
    previewUrls: [{ url: 'https://vos-fuel--active-xyz.web.app', expireTime: '2027-01-01' }],
    now: Date.parse('2026-12-01'),
  })
  assert.deepEqual(plan.remove, ['vos-fuel--old-abc.web.app'])
  assert.deepEqual(
    plan.next,
    old.filter((d) => !d.includes('--old-')),
  )
})
test('plain audit never removes domains; exact additions are idempotent', () => {
  const old = ['vos-zentrale.web.app', 'vos-fuel--old-abc.web.app']
  assert.deepEqual(planDomains(old).next, old)
  const next = planDomains(old, { add: ['vos-coo.vercel.app', 'vos-coo.vercel.app'] })
  assert.deepEqual(next.add, ['vos-coo.vercel.app'])
  assert.equal(next.next.length, 3)
  assert.throws(() => planDomains(old, { add: ['*.vercel.app'] }))
  assert.throws(() => planDomains(old, { add: ['https://vos-coo.vercel.app/'] }))
})

test('retains a production site with double hyphens and does not infer expiry from an invalid timestamp', () => {
  const domains = ['custom--production.web.app', 'vos-fuel--unknown-abc.web.app']
  const plan = planDomains(domains, {
    productionDomains: ['custom--production.web.app'],
    previewUrls: [{ url: 'https://vos-fuel--unknown-abc.web.app', expireTime: 'unknown' }],
  })
  assert.deepEqual(plan.remove, [])
})
