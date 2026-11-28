import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../platforms/fitness-twa/', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');

test('Fitness TWA wraps the separate product origin with Android 16 target', () => {
  const manifest = JSON.parse(read('twa-manifest.json'));
  const gradle = read('app/build.gradle');
  const android = read('app/src/main/AndroidManifest.xml');
  assert.equal(manifest.host, 'vitalos-fitness-prod.web.app');
  assert.equal(manifest.startUrl, '/');
  assert.equal(manifest.packageId, 'at.vitalos.fitness'); // provisional until confirmed
  assert.match(gradle, /targetSdkVersion 36/);
  assert.ok(gradle.includes(manifest.host));
  assert.ok(gradle.includes(manifest.packageId));
  assert.match(android, /android\.support\.customtabs\.trusted\.DEFAULT_URL/);
  assert.deepEqual(manifest.fingerprints, []);
});

test('TWA family uses distinct package IDs and product-only entry points', () => {
  const apps = JSON.parse(read('apps.json'));
  assert.deepEqual(Object.keys(apps), ['fitness', 'vitalos', 'sixpack', 'fuel', 'skills']);
  assert.equal(new Set(Object.values(apps).map(a => a.packageId)).size, 5);
  for (const app of Object.values(apps)) {
    assert.match(app.packageId, /^at\.vitalos\.[a-z]+$/);
    assert.ok(['vitalos-prod.web.app', 'vitalos-fitness-prod.web.app'].includes(app.host));
    assert.ok(app.startUrl.startsWith('/'));
  }
  assert.equal(apps.sixpack.startUrl, '/#sixpack');
  assert.equal(apps.fuel.startUrl, '/#fuel');
  assert.equal(apps.skills.startUrl, '/#skills');
  const android = read('app/src/main/AndroidManifest.xml');
  for (const name of ['Application', 'LauncherActivity', 'DelegationService']) {
    assert.ok(android.includes(`android:name="at.vitalos.fitness.${name}"`));
  }
  const gradle = read('app/build.gradle');
  assert.match(gradle, /productFlavors/);
  assert.match(gradle, /applicationId entry.packageId/);
  assert.match(gradle, /entry\.packageId\}\.fileprovider/);
});

test('shared-host section launchers do not compete for Android App Links', () => {
  assert.doesNotMatch(read('app/src/main/AndroidManifest.xml'), /android:autoVerify/);
  for (const flavor of ['fitness', 'vitalos']) {
    assert.match(read(`app/src/${flavor}/AndroidManifest.xml`), /android:autoVerify="true"/);
  }
});

test('each new flavor declares its own web relationship', () => {
  const apps = JSON.parse(read('apps.json'));
  for (const name of ['vitalos', 'sixpack', 'fuel', 'skills']) {
    const xml = read(`app/src/${name}/res/values/twa-origin.xml`);
    assert.ok(xml.includes(`https://${apps[name].host}`));
    assert.ok(!xml.includes('vitalos-fitness-prod.web.app'));
  }
});
