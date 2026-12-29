import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placementPoints, winBonus } from '../js/core/scoring.js';
import { sampleGame } from './fixtures.js';

const total = (level, gap) => 50 * placementPoints(level, gap) + winBonus(sampleGame({ level, elapsed: 50 * gap }));

test('T11 A1: fast beats slow, and hard beats easy', () => {
  assert.ok(total('hard', 4) > total('hard', 40));
  assert.ok(total('hard', 20) > total('easy', 20));
  assert.ok(total('master', 20) > total('expert', 20));
});
