import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { cellsOf, openRecorded, played } from './helpers/effects.js';
import { almostDone, byId, enter } from './helpers/play.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const names = (list) => [...new Set(list.map((a) => a.id))].sort();

test('T26 B1: each effect is missing when its setting is off', async (t) => {
  const effects = { highlightCombos: 'wave', solvedNumberAnimation: 'pulse', animatedScoring: 'points' };
  await Promise.all(Object.entries(effects).map(async ([setting, effect]) => {
    const page = await openRecorded(app, t, { game: almostDone([2, 29]), settings: { ...SETTINGS, [setting]: false } });
    await enter(page, 2, 4);
    assert.deepEqual(names(await played(page)), ['points', 'pulse', 'wave'].filter((x) => x !== effect));
    assert.equal(await byId(page, 'toast').count(), 1);
  }));
  const page = await openRecorded(app, t, { game: almostDone([2, 29]), settings: { ...SETTINGS, bestMove: false } });
  await enter(page, 2, 4);
  assert.equal(await byId(page, 'toast').count(), 0);
});

test('T26 B2: with Reduce Motion nothing moves', async (t) => {
  const page = await openRecorded(app, t, { game: almostDone([2, 29]) }, { reducedMotion: 'reduce' });
  await enter(page, 2, 4);
  assert.deepEqual(await played(page), []);
  assert.equal(await byId(page, 'toast').count(), 1, 'the message does not move, so it stays');
  await page.tap('[data-go="settings"]');
  const duration = await page.$eval('[data-setting]', (e) => getComputedStyle(e).transitionDuration);
  assert.equal(duration, '0s');
});

test('T26 B3: effects are the same for right and wrong digits', async (t) => {
  const seen = [];
  for (const digit of [4, 1]) { // 4 is right, 1 only looks possible
    const page = await openRecorded(app, t, { game: sampleGame() });
    await enter(page, 2, digit);
    seen.push(await played(page));
  }
  assert.equal(names(seen[0]).join(), 'points');
  assert.deepEqual(seen[0], seen[1]);

  // A row that is full without repeating a digit, but wrong.
  const values = sampleGame().values;
  Object.assign(values, { 2: 1, 3: 6, 5: 2, 6: 8, 7: 9 });
  const page = await openRecorded(app, t, { game: sampleGame({ values }) });
  await enter(page, 8, 4);
  assert.equal(cellsOf(await played(page), 'wave').length, 9);
  await page.tap('[data-go="home"]'); // leaving in the middle of an effect
  await page.waitForSelector('#app[data-screen="home"]');
});
