import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/store.js';
import { fakeStorage } from './helpers/storage.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const KEYS = ['settings', 'game', 'results'].map((k) => `sudoku.v1.${k}`);
const at = (n) => sampleGame({ id: `easy-${n}`, startedAt: `2026-01-0${n}T10:00:00.000Z` });

test('T14 B1: missing or damaged data gives defaults and never crashes', () => {
  for (const bad of [undefined, '', '{"half', 'null', '7', '"text"', '[]', '{}', '[null, 5]']) {
    const store = createStore(fakeStorage(bad === undefined ? {} : Object.fromEntries(KEYS.map((k) => [k, bad]))));
    assert.deepEqual(store.loadSettings(), SETTINGS, bad);
    assert.equal(store.loadGame(), null, bad);
    assert.deepEqual(store.loadResults(), [], bad);
  }
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); } };
  const store = createStore(broken);
  store.saveGame(at(1));
  store.saveGame(null);
  store.saveSettings(SETTINGS);
  store.startResult(at(1));
  assert.deepEqual(store.loadSettings(), SETTINGS);
});

test('T14 B2: new settings get their default, unknown and wrong ones are dropped', () => {
  const store = createStore(fakeStorage({ 'sudoku.v1.settings': '{"timer":false,"oldSetting":true,"sounds":"loud"}' }));
  assert.deepEqual(store.loadSettings(), { ...SETTINGS, timer: false });
});

test('T14 B3: a new game marks the unfinished one as abandoned, and results are never doubled', () => {
  const store = createStore(fakeStorage());
  store.startResult(at(1));
  store.startResult(at(1));
  assert.equal(store.loadResults().length, 1);
  store.finishResult({ ...at(1), elapsed: 60, score: 5, mistakes: 1, hintsUsed: 2 }, 'won', new Date('2026-01-01T11:00:00Z'));
  store.finishResult(at(1), 'won', new Date('2026-01-01T12:00:00Z'));
  store.startResult(at(2));
  store.startResult(at(3));
  const results = store.loadResults();
  assert.deepEqual(results.map((r) => r.result), ['won', 'abandoned', 'playing']);
  assert.deepEqual(results[0], {
    id: 'easy-1', level: 'easy', startedAt: '2026-01-01T10:00:00.000Z', finishedAt: '2026-01-01T11:00:00.000Z',
    elapsed: 60, score: 5, mistakes: 1, hintsUsed: 2, result: 'won',
  });
  store.clearResults();
  assert.deepEqual(store.loadResults(), []);
  store.finishResult(at(3), 'won', new Date('2026-01-03T11:00:00Z'));
  assert.equal(store.loadResults().length, 1, 'a game finished after a reset still counts');
});

test('T14 B4: importing a wrong file changes nothing and returns an error', () => {
  const store = createStore(fakeStorage());
  store.startResult(at(1));
  const before = store.exportAll();
  const newer = JSON.stringify({ ...JSON.parse(before), v: 99 });
  for (const bad of ['', 'hello', '{}', '[]', 'null', '{"app":"other","v":1}', newer, '{"app":"offline-sudoku","v":1,"results":5}']) {
    const answer = store.importAll(bad);
    assert.equal(answer.ok, false, bad);
    assert.ok(answer.error.length > 5);
  }
  assert.match(store.importAll(newer).error, /newer/);
  assert.equal(store.exportAll(), before);
});

test('T14 B5: every key starts with sudoku.v1.', () => {
  const storage = fakeStorage();
  const store = createStore(storage);
  store.saveSettings(SETTINGS);
  store.saveGame(at(1));
  store.startResult(at(1));
  assert.deepEqual(storage.keys().sort(), [...KEYS].sort());
  store.saveGame(null);
  assert.equal(store.loadGame(), null);
});
