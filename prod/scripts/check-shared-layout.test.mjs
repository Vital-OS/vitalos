import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  apps, checkSharedLayout, porcelainStatusArgs, usesAppMasterHeads,
} from './check-shared-layout.mjs';

const git = (cwd, args) => execFileSync('git', ['-c', 'protocol.file.allow=always', ...args], {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
}).trim();

function initRepo(dir) {
  mkdirSync(dir, { recursive: true });
  git(dir, ['init', '-b', 'master']);
  git(dir, ['config', 'user.email', 'layout-test@example.com']);
  git(dir, ['config', 'user.name', 'layout-test']);
  git(dir, ['config', 'protocol.file.allow', 'always']);
  git(dir, ['config', 'commit.gpgsign', 'false']);
}

function commitAll(dir, message) {
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-m', message]);
}

test('master-head mode is opt-in', () => {
  assert.equal(usesAppMasterHeads({}), false);
  assert.equal(usesAppMasterHeads({ VITALOS_CI_APP_MASTER_HEADS: 'true' }), false);
  assert.equal(usesAppMasterHeads({ VITALOS_CI_APP_MASTER_HEADS: '1' }), true);
  assert.deepEqual(porcelainStatusArgs({ masterHeads: false, untrackedFiles: 'no' }), [
    'status', '--porcelain', '--untracked-files=no',
  ]);
  assert.deepEqual(porcelainStatusArgs({ masterHeads: true, untrackedFiles: 'normal' }), [
    'status', '--porcelain', '--untracked-files=normal', '--ignore-submodules=all',
  ]);
});

test('strict pins fail on --remote gitlink drift; master-head mode accepts it', () => {
  const root = mkdtempSync(join(tmpdir(), 'vos-layout-'));
  const src = join(root, 'src');
  const meta = join(root, 'meta');
  const prod = join(meta, 'prod');
  try {
    const sixpack = join(src, 'sixpack');
    initRepo(sixpack);
    writeFileSync(join(sixpack, 'catalogContent.mjs'), 'export const n = 1;\n');
    commitAll(sixpack, 'sixpack');

    const origins = {};
    for (const app of apps) {
      const name = app.slice('src/apps/'.length);
      const dir = join(src, name);
      initRepo(dir);
      writeFileSync(join(dir, 'README'), `${name}\n`);
      if (name === 'plan') {
        git(dir, ['submodule', 'add', '--branch', 'master', sixpack, 'training/6pack']);
        git(dir, ['config', '-f', '.gitmodules', 'submodule.training/6pack.branch', 'master']);
      }
      commitAll(dir, name);
      origins[app] = dir;
    }

    initRepo(meta);
    mkdirSync(prod, { recursive: true });
    writeFileSync(join(meta, 'pnpm-workspace.yaml'), 'packages:\n  - prod\n');
    writeFileSync(join(meta, 'pnpm-lock.yaml'), 'importers:\n\n  prod:\n');
    writeFileSync(join(prod, 'package.json'), JSON.stringify({ name: '@vitalos/product' }));
    for (const app of apps) {
      git(meta, ['submodule', 'add', '--branch', 'master', origins[app], app]);
    }
    commitAll(meta, 'pins');

    const strict = { metaRoot: meta, productRoot: prod, env: {} };
    const ci = { metaRoot: meta, productRoot: prod, env: { VITALOS_CI_APP_MASTER_HEADS: '1' } };
    const pinned = checkSharedLayout(strict);
    assert.equal(pinned['src/apps/plan'], git(join(meta, 'src/apps/plan'), ['rev-parse', 'HEAD']));
    assert.deepEqual(checkSharedLayout(ci), pinned);

    const fuelReadme = join(meta, 'src/apps/fuel/README');
    writeFileSync(fuelReadme, 'local edit\n');
    assert.throws(() => checkSharedLayout(strict), /src\/apps\/fuel contains tracked edits/);
    assert.throws(() => checkSharedLayout(ci), /src\/apps\/fuel contains tracked edits/);
    writeFileSync(fuelReadme, 'fuel\n');

    writeFileSync(join(sixpack, 'catalogContent.mjs'), 'export const n = 2;\n');
    commitAll(sixpack, 'sixpack master');
    git(join(meta, 'src/apps/plan'), ['submodule', 'update', '--init', '--remote', '--checkout', '--', 'training/6pack']);
    const drifted = git(join(meta, 'src/apps/plan'), ['status', '--porcelain', '--untracked-files=no']);
    assert.match(drifted, /training\/6pack/);
    assert.throws(() => checkSharedLayout(strict), /src\/apps\/plan contains tracked edits/);
    const afterNested = checkSharedLayout(ci);
    assert.equal(afterNested['src/apps/plan'], pinned['src/apps/plan']);
    assert.equal(
      git(meta, porcelainStatusArgs({ masterHeads: true, untrackedFiles: 'normal' })),
      '',
    );

    writeFileSync(join(origins['src/apps/fitness'], 'README'), 'fitness master\n');
    commitAll(origins['src/apps/fitness'], 'fitness master');
    git(meta, ['submodule', 'update', '--init', '--remote', '--checkout', '--', 'src/apps/fitness']);
    const fitnessHead = git(join(meta, 'src/apps/fitness'), ['rev-parse', 'HEAD']);
    assert.notEqual(fitnessHead, pinned['src/apps/fitness']);
    assert.throws(() => checkSharedLayout(strict), /src\/apps\/fitness differs from its parent pin/);
    const built = checkSharedLayout(ci);
    assert.equal(built['src/apps/fitness'], fitnessHead);
    assert.equal(built['src/apps/plan'], pinned['src/apps/plan']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
