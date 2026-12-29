import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { cell, hold, lockedDigits, valueAt } from './helpers/play.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();

test('T28 A1: holding a digit locks it and fills the cells tapped after it', async (t) => {
  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame(), settings: { ...SETTINGS, numberFirst: true } } });
  await page.waitForSelector('[data-cell]');
  await cell(page, 80 - 8).tap(); // selected before, stays empty
  await hold(page, 4);
  assert.equal(await lockedDigits(page), '4');
  assert.equal(await valueAt(page, 72), 0);
  assert.match(await cell(page, 36).getAttribute('data-state'), /same/, 'equal digits are marked');
  await cell(page, 2).tap();
  await cell(page, 16).tap();
  assert.deepEqual([await valueAt(page, 2), await valueAt(page, 16)], [4, 4]);
  await cell(page, 0).tap();
  assert.equal(await valueAt(page, 0), 5, 'filled cells are only selected');
  await app.shot(page, 'T28-A1-locked');
  await hold(page, 6);
  await cell(page, 2).tap();
  assert.equal(await valueAt(page, 2), 4, 'also the ones the player filled');
});
