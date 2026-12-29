import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { showBoard, cell, cellsWith } from './helpers/board.js';

const app = useApp();

test('T16 B1: duplicates are marked, mistakes only when they are visible', async (t) => {
  // 5 clashes with the 5 in row 1. 1 in cell 3 is allowed but wrong.
  const page = await showBoard(app, t, { set: { 2: 5, 3: 2 }, selected: 2 });
  assert.deepEqual(await cellsWith(page, 'duplicate'), [0, 2]);
  assert.deepEqual(await cellsWith(page, 'mistake'), []);
  assert.deepEqual(await cellsWith(page, 'selected'), [2], 'selected and duplicate at once');
  for (const name of ['autoCheck', 'mistakeLimit']) {
    const shown = await showBoard(app, t, { set: { 2: 5, 3: 2 }, settings: { [name]: true } });
    assert.deepEqual(await cellsWith(shown, 'mistake'), [2, 3]);
    await app.shot(shown, 'T16-B1-mistakes');
  }
});

test('T16 B2: each highlight disappears when its setting is off', async (t) => {
  const settings = { highlightAreas: false, highlightIdentical: false, highlightDuplicates: false };
  const page = await showBoard(app, t, { set: { 2: 5 }, selected: 2, settings });
  for (const word of ['area', 'same', 'duplicate']) assert.deepEqual(await cellsWith(page, word), [], word);
  assert.deepEqual(await cellsWith(page, 'selected'), [2]);
  const empty = await showBoard(app, t, { selected: 2 });
  assert.deepEqual(await cellsWith(empty, 'same'), [], 'an empty cell has no equal digits');
  const hint = await showBoard(app, t, { highlight: [7, 8] });
  assert.deepEqual(await cellsWith(hint, 'hint'), [7, 8]);
});

test('T16 B3: givens look different from own digits, and the board fits small screens', async (t) => {
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const page = await showBoard(app, t, { set: { 2: 4 }, notes: { 3: all }, viewport: { width: 320, height: 568 } });
  const color = (i) => cell(page, i).evaluate((e) => getComputedStyle(e).color);
  assert.notEqual(await color(0), await color(2));
  const box = await page.locator('[data-cell]').first().locator('..').boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 320, 'fits the width');
  assert.ok(Math.abs(box.width - box.height) < 2, 'square');
  const spill = await cell(page, 3).evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]);
  assert.deepEqual(spill, [0, 0], 'nine notes fit in a cell');
  await app.shot(page, 'T16-B3-small');
});
