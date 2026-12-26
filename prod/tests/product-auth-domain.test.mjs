import test from 'node:test';
import assert from 'node:assert/strict';
import { productConfigForHost } from '../scripts/product-auth-domain.mjs';

const config = { projectId: 'vitalos-prod', authDomain: 'vitalos-prod.firebaseapp.com', appId: 'test-product' };
test('product builds retain the configured OAuth callback on both Hosting sites', () => {
  for (const host of ['vitalos-prod.web.app', 'vitalos-fitness-prod.web.app']) {
    assert.deepEqual(JSON.parse(productConfigForHost(JSON.stringify(config), host)), config);
  }
});
test('private projects, unregistered auth domains and unknown hosts fail closed', () => {
  for (const patch of [{ projectId: 'fitness-aos' }, { authDomain: 'vitalos-prod.web.app' }, { authDomain: '' }]) {
    assert.throws(() => productConfigForHost(JSON.stringify({ ...config, ...patch }), 'vitalos-prod.web.app'));
  }
  assert.throws(() => productConfigForHost(JSON.stringify(config), 'other.web.app'));
});
