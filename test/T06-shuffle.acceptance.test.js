import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, pickPuzzle } from '../js/core/shuffle.js';
import { GIVENS } from './fixtures.js';

test('T06 A1: starting the same level many times gives different looking puzzles', () => {
  const rng = makeRng(1);
  const seen = new Set(Array.from({ length: 50 }, () => pickPuzzle({ easy: [GIVENS] }, 'easy', rng).givens));
  assert.equal(seen.size, 50);
});
