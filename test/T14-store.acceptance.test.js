import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/store.js';
import { fakeStorage } from './helpers/storage.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const game = sampleGame({ elapsed: 90, score: 300 });

function used(storage) {
  const store = createStore(storage);
  store.saveSettings({ ...SETTINGS, autoCheck: true });
  store.startResult(game);
  store.saveGame(game);
  return store;
}
const everything = (s) => [s.loadSettings(), s.loadGame(), s.loadResults()];

test('T14 A1: game, settings and results are the same after a restart', () => {
  const storage = fakeStorage();
  used(storage);
  const [settings, saved, results] = everything(createStore(storage));
  assert.deepEqual(settings, { ...SETTINGS, autoCheck: true });
  assert.deepEqual(saved, game);
  assert.equal(results.length, 1);
  assert.equal(results[0].result, 'playing');
});

test('T14 A2: an export imported on an empty phone brings everything back', () => {
  const old = used(fakeStorage());
  const fresh = createStore(fakeStorage());
  assert.deepEqual(fresh.importAll(old.exportAll()), { ok: true, games: 1 });
  assert.deepEqual(everything(fresh), everything(old));
});
