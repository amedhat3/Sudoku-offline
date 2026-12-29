import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve } from '../js/core/solver.js';
import { GIVENS, SOLUTION } from './fixtures.js';

test('T05 A1: the sample puzzle is solved correctly', () => {
  assert.equal(solve(GIVENS), SOLUTION);
});
