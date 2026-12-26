import test from 'node:test';
import assert from 'node:assert/strict';
import { getEditionEntryTab, usesClaritySwitch } from '../src/shell/productEdition.js';

test('Observe opens Clarity journaling while Operate retains the structured AlphaOS entry', () => {
  assert.equal(usesClaritySwitch('observe'), true);
  assert.equal(usesClaritySwitch('operate'), false);
  assert.equal(getEditionEntryTab('observe'), 'home');
  assert.equal(getEditionEntryTab('operate'), 'habits');
  assert.equal(usesClaritySwitch('core'), false);
});
