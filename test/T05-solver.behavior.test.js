import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, countSolutions } from '../js/core/solver.js';
import { conflicts } from '../js/core/grid.js';
import { GIVENS, SOLUTION } from './fixtures.js';

test('T05 B1: a grid that breaks the rules has no solution', () => {
  const twoFives = `55${'0'.repeat(79)}`;
  assert.equal(solve(twoFives), null);
  assert.equal(countSolutions(twoFives), 0);
  const deadEnd = `012345678${'9'.padEnd(72, '0')}`;
  assert.equal(solve(deadEnd), null);
});

test('T05 B2: an empty grid counts 2 solutions and stops', () => {
  const start = performance.now();
  assert.equal(countSolutions('0'.repeat(81)), 2);
  assert.ok(performance.now() - start < 1000);
});

test('T05 B3: the sample has exactly one solution, and a full grid returns itself', () => {
  assert.equal(countSolutions(GIVENS), 1);
  assert.equal(solve(SOLUTION), SOLUTION);
});

test('T05 B4: a 17-clue puzzle is solved in under a second', () => {
  const start = performance.now();
  const answer = solve('000000010400000000020000000000050407008000300001090000300400200050100000000806000');
  assert.ok(performance.now() - start < 1000);
  assert.match(answer, /^[1-9]{81}$/);
  assert.equal(conflicts([...answer].map(Number)).size, 0);
});
