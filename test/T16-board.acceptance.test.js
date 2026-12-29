import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { showBoard, cell, cellsWith } from './helpers/board.js';
import { PEERS } from '../js/core/grid.js';
import { GIVENS } from './fixtures.js';

const app = useApp();

test('T16 A1: the sample board shows givens, own digits and notes', async (t) => {
  const page = await showBoard(app, t, { set: { 2: 4, 3: 6 }, notes: { 5: [2, 6, 8], 9: [], 79: [1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, 8), 10: [2, 4, 7] }, selected: 2 });
  assert.equal(await page.locator('[data-cell]').count(), 81);
  assert.equal((await cellsWith(page, 'given')).length, 30);
  assert.equal(await cell(page, 0).innerText(), '5');
  assert.equal(await cell(page, 2).getAttribute('data-value'), '4');
  assert.equal(await cell(page, 5).getAttribute('data-value'), '0');
  assert.equal(await cell(page, 5).getAttribute('data-notes'), '2 6 8');
  assert.match(await cell(page, 5).innerText(), /2\s*6\s*8/);
  assert.equal(await cell(page, 5).getAttribute('aria-label'), 'Row 1, column 6, empty, notes 2 6 8');
  assert.equal(await cell(page, 0).getAttribute('aria-label'), 'Row 1, column 1, 5, given');
  await app.shot(page, 'T16-A1-board');
});

test('T16 A2: tapping reports the cell, selecting highlights its area and equal digits', async (t) => {
  const page = await showBoard(app, t, { selected: 0 });
  await cell(page, 40).tap();
  assert.deepEqual(await page.evaluate(() => window.taps), [40]);
  assert.deepEqual(await cellsWith(page, 'selected'), [0]);
  assert.deepEqual(await cellsWith(page, 'area'), [...PEERS[0]].sort((a, b) => a - b));
  const fives = [...GIVENS].flatMap((c, i) => (c === '5' && i ? [i] : []));
  assert.deepEqual(await cellsWith(page, 'same'), fives);
});
