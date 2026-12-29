import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, useApp } from './helpers/app.js';
import { act, byId, enter, valueAt } from './helpers/play.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const open = async (t, storage) => {
  const page = await app.open(t, '?screen=game', { storage });
  await page.waitForSelector('[data-cell]');
  return page;
};

test('T18 B1: a new game is recorded once, and there is no empty board without a game', async (t) => {
  const page = await app.open(t, '?screen=game&level=master');
  await page.waitForSelector('[data-cell]');
  const results = await savedData(page, 'results');
  assert.equal(results.length, 1);
  assert.deepEqual([results[0].level, results[0].result], ['master', 'playing']);
  for (const [address, storage] of [['?screen=game', {}], ['?screen=game&level=silly', {}], ['?screen=game', { game: sampleGame({ status: 'won' }) }]]) {
    const other = await app.open(t, address, { storage });
    await other.waitForSelector('#app[data-screen="home"]');
  }
});

test('T18 B2: the number of mistakes is shown only when mistakes are visible', async (t) => {
  const hidden = await open(t, { game: sampleGame() });
  await enter(hidden, 2, 1);
  assert.ok(await byId(hidden, 'mistakes').isHidden());
  const shown = await open(t, { game: sampleGame(), settings: { ...SETTINGS, mistakeLimit: true } });
  await enter(shown, 2, 1);
  assert.match(await byId(shown, 'mistakes').innerText(), /1\s*\/\s*3/);
});

test('T18 B3: the game is saved after every move', async (t) => {
  const page = await open(t, { game: sampleGame() });
  await page.tap('[data-digit="4"]'); // no cell selected yet
  assert.equal((await savedData(page, 'game')).history.length, 0);
  await enter(page, 2, 4);
  assert.equal((await savedData(page, 'game')).values[2], 4);
  await act(page, 'undo');
  assert.equal((await savedData(page, 'game')).values[2], 0);
  await enter(page, 0, 9);
  assert.equal(await valueAt(page, 0), 5, 'a given stays');
});
