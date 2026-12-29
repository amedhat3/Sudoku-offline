import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { act, almostDone, cell, hold, lockedDigits, valueAt } from './helpers/play.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const open = async (t, game, numberFirst = true) => {
  const page = await app.open(t, '?screen=game', { storage: { game, settings: { ...SETTINGS, numberFirst } } });
  await page.waitForSelector('[data-cell]');
  return page;
};

test('T28 B1: tapping the locked digit unlocks it, another digit takes over the lock', async (t) => {
  const page = await open(t, sampleGame());
  await hold(page, 4);
  await page.tap('[data-digit="4"]');
  assert.equal(await lockedDigits(page), '');
  await cell(page, 2).tap();
  assert.equal(await valueAt(page, 2), 0);
  await page.tap('[data-digit="4"]');
  assert.equal(await valueAt(page, 2), 4, 'normal input works again');

  await hold(page, 4);
  await hold(page, 6);
  assert.equal(await lockedDigits(page), '6');
  await cell(page, 3).tap();
  await page.tap('[data-digit="2"]');
  assert.deepEqual([await lockedDigits(page), await valueAt(page, 3)], ['2', 6], 'a tap moves the lock and changes no cell');
});

test('T28 B2: with notes on, the locked digit adds and removes notes', async (t) => {
  const page = await open(t, sampleGame());
  await act(page, 'notes');
  await hold(page, 4);
  await cell(page, 2).tap();
  await cell(page, 3).tap();
  assert.deepEqual([await cell(page, 2).getAttribute('data-notes'), await cell(page, 3).getAttribute('data-notes')], ['4', '4']);
  await cell(page, 2).tap();
  assert.equal(await cell(page, 2).getAttribute('data-notes'), '');

  // The ninth one unlocks the digit.
  const last = await open(t, almostDone([2, 3]));
  await hold(last, 4);
  await cell(last, 2).tap();
  assert.equal(await valueAt(last, 2), 4);
  assert.equal(await lockedDigits(last), '');
});

test('T28 B3: with the setting off, a long press is a normal tap', async (t) => {
  const page = await open(t, sampleGame(), false);
  await cell(page, 2).tap();
  await hold(page, 4);
  assert.equal(await valueAt(page, 2), 4);
  assert.equal(await lockedDigits(page), '');
  await cell(page, 3).tap();
  assert.equal(await valueAt(page, 3), 0);
});
