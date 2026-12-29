import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { almostDone, byId, enter } from './helpers/play.js';

const app = useApp();
const open = async (t, storage) => {
  const page = await app.open(t, '?screen=game', { storage });
  await page.waitForSelector('[data-cell]');
  return page;
};
const old = (elapsed, score) => ({
  id: 'easy-1', level: 'easy', startedAt: '2026-01-01T10:00:00.000Z', finishedAt: '2026-01-01T11:00:00.000Z',
  elapsed, score, mistakes: 0, hintsUsed: 0, result: 'won',
});

test('T21 A1: finishing shows time, score, mistakes and a new best', async (t) => {
  const page = await open(t, { game: almostDone([2, 3], { elapsed: 600, mistakes: 2 }), results: [old(900, 999999)] });
  await enter(page, 2, 4);
  await enter(page, 3, 6);
  const text = await byId(page, 'end-panel').innerText();
  assert.match(text, /10:0\d/);
  assert.match(text, /[34],\d{3}/, 'score with the bonus');
  assert.match(text, /Mistakes\s*2/);
  assert.match(text, /best time/i);
  assert.doesNotMatch(text, /best score/i);
  await app.shot(page, 'T21-A1-won');
});

test('T21 A2: New game leads to the levels and there is nothing to continue', async (t) => {
  const page = await open(t, { game: almostDone([2]) });
  await enter(page, 2, 4);
  assert.match(await byId(page, 'end-panel').innerText(), /best score/i, 'the first win is always a best');
  await byId(page, 'new-game').tap();
  await page.waitForSelector('#app[data-screen="home"]');
  assert.equal(await page.locator('[data-action="continue"]').count(), 0);
});
