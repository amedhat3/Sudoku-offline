import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, useApp } from './helpers/app.js';
import { byId } from './helpers/play.js';
import { result } from './helpers/results.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const stat = (page, name) => page.locator(`[data-stat="${name}"]`).innerText();

test('T23 B1: without games there are zeros and dashes', async (t) => {
  const page = await app.open(t, '?screen=stats');
  await page.waitForSelector('[data-stat]');
  assert.deepEqual([await stat(page, 'started'), await stat(page, 'winRate'), await stat(page, 'bestAll')], ['0', '0%', '–']);
  assert.deepEqual([await stat(page, 'bestTime'), await stat(page, 'avgTime')], ['–', '–']);
  await app.shot(page, 'T23-B1-empty');
});

test('T23 B2: Reset asks first and keeps settings and the current game', async (t) => {
  const storage = { results: [result('hard', 1)], settings: { ...SETTINGS, timer: false }, game: sampleGame() };
  const page = await app.open(t, '?screen=stats', { storage });
  await byId(page, 'reset').tap();
  await byId(page, 'cancel').tap();
  assert.equal(await stat(page, 'started'), '1');
  await byId(page, 'reset').tap();
  await byId(page, 'confirm').tap();
  assert.equal(await stat(page, 'started'), '0');
  assert.deepEqual(await savedData(page, 'results'), []);
  assert.equal((await savedData(page, 'settings')).timer, false);
  assert.equal((await savedData(page, 'game')).id, 'sample');
});
