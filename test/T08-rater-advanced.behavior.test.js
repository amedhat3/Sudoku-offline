import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyStep, nextStep } from '../js/core/rater.js';
import { candidates } from '../js/core/grid.js';
import { makeRng } from '../js/core/shuffle.js';
import { countSolutions, solve } from '../js/core/solver.js';
import { shuffle } from '../js/core/shuffle.js';
import { mask, open, removedCells } from './helpers/candidates.js';
import { SOLUTION } from './fixtures.js';

const step = (change) => nextStep(Array(81).fill(0), open(change));
const only = (c, digit, line, cells) => { for (const i of line) if (!cells.includes(i)) c[i] &= ~mask(digit); };
const row = (r) => Array.from({ length: 9 }, (_, k) => r * 9 + k);
const column = (k) => Array.from({ length: 9 }, (_, r) => r * 9 + k);

test('T08 B1: naked and hidden triples', () => {
  const naked = step((c) => { c[0] = mask(1, 2); c[4] = mask(2, 3); c[8] = mask(1, 3); });
  assert.deepEqual([naked.technique, naked.cells], ['nakedTriple', [0, 4, 8]]);
  assert.deepEqual(removedCells(naked, 3), [1, 2, 3, 5, 6, 7]);
  const hidden = step((c) => { for (const d of [1, 2, 3]) only(c, d, row(0), [0, 4, 8]); });
  assert.deepEqual([hidden.technique, hidden.cells], ['hiddenTriple', [0, 4, 8]]);
  assert.deepEqual(removedCells(hidden, 7), [0, 4, 8]);
});

test('T08 B2: X-Wing and Swordfish, in rows and in columns', () => {
  const rows = step((c) => { only(c, 1, row(0), [0, 4]); only(c, 1, row(4), [36, 40]); });
  assert.equal(rows.technique, 'xWing');
  assert.deepEqual(removedCells(rows, 1), [9, 13, 18, 22, 27, 31, 45, 49, 54, 58, 63, 67, 72, 76]);
  const columns = step((c) => { only(c, 1, column(0), [0, 36]); only(c, 1, column(4), [4, 40]); });
  assert.equal(columns.technique, 'xWing');
  assert.deepEqual(removedCells(columns, 1), [1, 2, 3, 5, 6, 7, 8, 37, 38, 39, 41, 42, 43, 44]);
  const fish = step((c) => {
    only(c, 1, row(0), [0, 4]);
    only(c, 1, row(3), [31, 35]);
    only(c, 1, row(6), [54, 62]);
  });
  assert.equal(fish.technique, 'swordfish');
  assert.equal(fish.eliminations.length, 18);
});

test('T08 B3: XY-Wing', () => {
  const s = step((c) => { c[0] = mask(1, 2); c[4] = mask(1, 3); c[36] = mask(2, 3); });
  assert.deepEqual([s.technique, s.cells], ['xyWing', [0, 4, 36]]);
  assert.deepEqual(removedCells(s, 3), [40]);
});

test('T08 B4: no step ever removes a digit of the solution', () => {
  const rng = makeRng(11);
  const used = new Set();
  for (let n = 0; n < 60; n++) {
    const solution = shuffle(SOLUTION, rng);
    const grid = [...solution];
    for (const i of [...Array(81).keys()].sort(() => rng() - 0.5)) {
      const digit = grid[i];
      grid[i] = '0';
      if (countSolutions(grid.join('')) > 1) grid[i] = digit;
    }
    assert.equal(solve(grid.join('')), solution);
    const values = grid.map(Number);
    const cands = values.map((_, i) => candidates(values, i));
    for (let s = nextStep(values, cands); s; s = nextStep(values, cands)) {
      used.add(s.technique);
      if (s.digit) assert.equal(s.digit, Number(solution[s.cells[0]]), s.technique);
      for (const [cell, d] of s.eliminations) assert.notEqual(d, Number(solution[cell]), s.technique);
      applyStep(values, cands, s);
    }
  }
  assert.ok(used.size >= 7, `only saw ${[...used]}`);
});
