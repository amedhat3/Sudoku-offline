import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rate } from '../js/core/rater.js';
import { makeRng, shuffle } from '../js/core/shuffle.js';

const LEVELS = ['easy', 'medium', 'hard', 'expert', 'master'];

test('T10 B1: at least 100 different puzzles for hard, expert and master', async () => {
  const { PACK } = await import('../js/data/puzzles.js');
  assert.deepEqual(Object.keys(PACK), LEVELS);
  for (const level of LEVELS) assert.ok(new Set(PACK[level]).size >= 100, level);
});

test('T10 B2: shuffling a puzzle does not change its level', async () => {
  const { PACK } = await import('../js/data/puzzles.js');
  const rng = makeRng(5);
  for (const level of LEVELS) {
    assert.ok(PACK[level], level);
    for (const grid of PACK[level].slice(0, 100)) assert.equal(rate(shuffle(grid, rng))?.level, level, grid);
  }
});
