import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import vm from 'node:vm';

const assets = resolve(process.argv[2], 'assets');
let checked = 0;
for (const name of readdirSync(assets).filter(name => name.endsWith('.js'))) {
  const code = readFileSync(join(assets, name), 'utf8');
  const match = /function [\w$]+\(\{\s*onUpdate\s*[:,]/.exec(code);
  if (!match) continue;
  let script;
  for (let end = code.indexOf('}', match.index); end !== -1; end = code.indexOf('}', end + 1)) {
    try { script = new vm.Script(`(${code.slice(match.index, end + 1)})`); break; }
    catch (error) { if (!(error instanceof SyntaxError)) throw error; }
  }
  if (!script) throw new Error('Could not isolate the bundled update watcher');
  const watcher = script.runInNewContext({ fetch() {} });
  const cleanup = watcher({ onUpdate: null, build: 'smoke', intervalMs: 1, document: null, window: null, serviceWorker: null });
  if (typeof cleanup !== 'function') throw new Error('Update watcher did not return cleanup');
  checked++;
}
if (!checked) throw new Error('No bundled update watcher found');
console.log(`PASS: ${checked} bundled update watcher(s) initialized without ReferenceError`);
