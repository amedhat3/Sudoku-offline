import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextStep, rate } from '../js/core/rater.js';
import { ALL_DIGITS } from '../js/core/grid.js';
import { mask, open, removedCells } from './helpers/candidates.js';

const step = (change) => nextStep(Array(81).fill(0), open(change));

test('T07 B1: naked singles and hidden singles', () => {
  const naked = step((c) => { c[40] = mask(7); });
  assert.deepEqual([naked.technique, naked.cells, naked.digit], ['nakedSingle', [40], 7]);
  const hidden = step((c) => { for (let i = 1; i < 9; i++) c[i] &= ~mask(3); });
  assert.deepEqual([hidden.technique, hidden.cells, hidden.digit], ['hiddenSingle', [0], 3]);
});

test('T07 B2: locked candidates, from box to row and from row to box', () => {
  const pointing = step((c) => { for (const i of [9, 10, 11, 18, 19, 20]) c[i] &= ~mask(1); });
  assert.equal(pointing.technique, 'lockedCandidates');
  assert.equal(pointing.digit, null);
  assert.deepEqual(removedCells(pointing, 1), [3, 4, 5, 6, 7, 8]);
  const claiming = step((c) => { for (const i of [3, 4, 5, 6, 7, 8]) c[i] &= ~mask(1); });
  assert.equal(claiming.technique, 'lockedCandidates');
  assert.deepEqual(removedCells(claiming, 1), [9, 10, 11, 18, 19, 20]);
});

test('T07 B3: naked pairs and hidden pairs', () => {
  const naked = step((c) => { c[0] = c[4] = mask(1, 2); });
  assert.deepEqual([naked.technique, naked.cells], ['nakedPair', [0, 4]]);
  assert.deepEqual(removedCells(naked, 2), [1, 2, 3, 5, 6, 7, 8]);
  const hidden = step((c) => { for (const i of [1, 2, 3, 5, 6, 7, 8]) c[i] &= ~mask(1, 2); });
  assert.deepEqual([hidden.technique, hidden.cells], ['hiddenPair', [0, 4]]);
  assert.deepEqual(removedCells(hidden, 9), [0, 4]);
  assert.deepEqual(removedCells(hidden, 1), []);
});

test('T07 B4: the easiest technique comes first', () => {
  const s = step((c) => {
    c[0] = c[4] = mask(1, 2);
    for (let i = 73; i < 81; i++) c[i] &= ~mask(3);
  });
  assert.equal(s.technique, 'hiddenSingle');
});

test('T07 B5: null when logic is not enough or the grid is impossible', () => {
  assert.equal(nextStep(Array(81).fill(0), Array(81).fill(ALL_DIGITS)), null);
  assert.equal(rate('0'.repeat(81)), null);
  assert.equal(rate(`55${'0'.repeat(79)}`), null);
  assert.equal(step((c) => { c[5] = 0; }), null, 'a cell without candidates');
});
