import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rate } from '../js/core/rater.js';
import { GIVENS, SOLUTION } from './fixtures.js';

test('T07 A1: the sample puzzle is solved by logic alone and rated medium', () => {
  assert.equal(rate(GIVENS).level, 'medium');
  const easy = [...GIVENS].map((c, i) => (i % 5 === 2 ? SOLUTION[i] : c)).join('');
  assert.ok([...easy].filter((c) => c !== '0').length >= 38);
  assert.equal(rate(easy).level, 'easy');
});
