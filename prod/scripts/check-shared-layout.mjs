import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const productRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const metaRoot = resolve(productRoot, '..');
export const git = (cwd, args) => execFileSync('git', args, {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
}).trim();
export const apps = ['src/apps/fitness', 'src/apps/fuel', 'src/apps/journal',
  'src/apps/relax', 'src/apps/plan'];

// CI sets this after update-apps-master.sh. Local checkouts stay strict.
export function usesAppMasterHeads(env = process.env) {
  return env.VITALOS_CI_APP_MASTER_HEADS === '1';
}

// --ignore-submodules=all hides gitlink drift (nested 6pack --remote, app
// master HEAD != parent snapshot) and still reports edits to tracked files.
export function porcelainStatusArgs({ masterHeads, untrackedFiles }) {
  const args = ['status', '--porcelain', `--untracked-files=${untrackedFiles}`];
  if (masterHeads) args.push('--ignore-submodules=all');
  return args;
}

export function checkSharedLayout({
  metaRoot: root = metaRoot,
  productRoot: prod = productRoot,
  env = process.env,
} = {}) {
  const masterHeads = usesAppMasterHeads(env);
  assert.equal(realpathSync(git(prod, ['rev-parse', '--show-toplevel'])), realpathSync(root));
  for (const path of ['.git', '.gitmodules', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', ...apps]) {
    assert(!existsSync(resolve(prod, path)), `prod/${path} duplicates parent ownership`);
  }
  const workspace = readFileSync(resolve(root, 'pnpm-workspace.yaml'), 'utf8');
  assert.match(workspace, /^\s*-\s*["']?prod["']?\s*$/m);
  const lock = readFileSync(resolve(root, 'pnpm-lock.yaml'), 'utf8');
  assert.match(lock, /^  prod:\s*$/m, 'Shared lockfile has no prod importer; finish pnpm install --lockfile-only');
  const pins = {};
  for (const app of apps) {
    const path = resolve(root, app);
    const entry = git(root, ['ls-tree', 'HEAD', '--', app]).split(/\s+/);
    const markerMode = git(root, ['ls-tree', 'HEAD', '--', `${app}/.vos-source`]).split(/\s+/)[0];
    // Downstream pilot: regular files in the meta repo, marked by a committed
    // .vos-source, instead of a gitlink. The pin is that committed text.
    if (entry[0] === '040000' && markerMode === '100644') {
      assert(!existsSync(resolve(path, '.git')), `${app} downstream source is a separate checkout`);
      assert.equal(
        git(root, ['status', '--porcelain', '--untracked-files=no', '--', app]),
        '',
        `${app} contains tracked edits`,
      );
      const sourceCommit = git(root, ['show', `HEAD:${app}/.vos-source`])
        .match(/^source-commit:\s*(\S+)/m)?.[1];
      assert(sourceCommit, `${app} .vos-source is missing source-commit`);
      pins[app] = sourceCommit;
      continue;
    }
    assert(existsSync(resolve(path, '.git')), `${app} is not initialized`);
    assert.equal(entry[0], '160000', `${app} is not a committed submodule`);
    const head = git(path, ['rev-parse', 'HEAD']);
    if (!masterHeads) {
      assert.equal(head, entry[2], `${app} differs from its parent pin`);
    }
    assert.equal(
      git(path, porcelainStatusArgs({ masterHeads, untrackedFiles: 'no' })),
      '',
      `${app} contains tracked edits`,
    );
    pins[app] = masterHeads ? head : entry[2];
  }
  assert.equal(JSON.parse(readFileSync(resolve(prod, 'package.json'))).name, '@vitalos/product');
  return pins;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pins = checkSharedLayout();
  console.log(usesAppMasterHeads()
    ? 'PASS: tracked prod/ uses current app master heads without local app edits'
    : 'PASS: tracked prod/ uses committed sibling app pins and downstream sources');
  for (const [app, sha] of Object.entries(pins)) console.log(`${app} ${sha}`);
}
