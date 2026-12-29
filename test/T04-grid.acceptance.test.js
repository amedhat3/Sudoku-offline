import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candidates } from '../js/core/grid.js';
import { sampleGame } from './fixtures.js';

test('T04 A1: the first empty cell of the sample allows exactly 1, 2 and 4', () => {
  const mask = candidates(sampleGame().values, 2);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => mask & (1 << d)), [1, 2, 4]);
});
