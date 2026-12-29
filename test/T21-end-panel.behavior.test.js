import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, until, useApp } from './helpers/app.js';
import { act, almostDone, byId, enter, valueAt } from './helpers/play.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const open = async (t, storage) => {
  const page = await app.open(t, '?screen=game', { storage });
  await page.waitForSelector('[data-cell]');
  return page;
};

test('T21 B1: the win is recorded once, also after a reload', async (t) => {
  const page = await open(t, { game: almostDone([2]) });
  await enter(page, 2, 4);
  await byId(page, 'end-panel').waitFor();
  const [first, ...more] = await savedData(page, 'results');
  assert.equal(more.length, 0);
  assert.equal(first.result, 'won');
  assert.ok(first.finishedAt && first.score > 0);
  assert.equal(await savedData(page, 'game'), null);
  await page.reload();
  await page.waitForSelector('#app[data-screen="home"]');
  assert.deepEqual(await savedData(page, 'results'), [first]);
});

test('T21 B2: a loss has its own panel and is recorded as lost', async (t) => {
  const page = await open(t, { game: sampleGame({ mistakes: 2 }), settings: { ...SETTINGS, mistakeLimit: true } });
  await enter(page, 2, 1);
  assert.match(await byId(page, 'end-panel').innerText(), /three mistakes/i);
  assert.equal((await savedData(page, 'results'))[0].result, 'lost');
  assert.equal(await savedData(page, 'game'), null);
  await app.shot(page, 'T21-B2-lost');
  await byId(page, 'again').tap();
  await until(page, () => JSON.parse(localStorage.getItem('sudoku.v1.results')).length === 2);
  assert.equal(await byId(page, 'end-panel').count(), 0);
  assert.equal((await savedData(page, 'game')).status, 'playing');
});

test('T21 B3: a full wrong grid says so without saying where, and the game goes on', async (t) => {
  // 7 clashes with the row, so the grid is full but wrong.
  const page = await open(t, { game: almostDone([2]), settings: { ...SETTINGS, highlightDuplicates: false, hideUsedNumbers: false } });
  await enter(page, 2, 7);
  const text = await byId(page, 'wrong-panel').innerText();
  assert.doesNotMatch(text, /row|column|\d/i);
  await byId(page, 'keep-looking').tap();
  assert.equal(await savedData(page, 'results'), null);
  await act(page, 'erase');
  assert.equal(await valueAt(page, 2), 0);
  await enter(page, 2, 4);
  await byId(page, 'end-panel').waitFor();
});
