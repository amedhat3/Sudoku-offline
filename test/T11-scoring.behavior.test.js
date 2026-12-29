import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placementPoints, unitPoints, winBonus } from '../js/core/scoring.js';
import { sampleGame } from './fixtures.js';

const bonus = (changes) => winBonus(sampleGame({ level: 'hard', ...changes }));

test('T11 B1: double points up to 5 seconds, the base from 30, even in between', () => {
  assert.equal(placementPoints('hard', 0), 200);
  assert.equal(placementPoints('hard', 5), 200);
  assert.equal(placementPoints('hard', 17.5), 150);
  assert.equal(placementPoints('hard', 30), 100);
  assert.equal(placementPoints('hard', 90000), 100);
  assert.deepEqual(['easy', 'medium', 'hard', 'expert', 'master'].map((l) => placementPoints(l, 60)), [50, 75, 100, 150, 200]);
});

test('T11 B2: a unit earns 5 times the base', () => {
  assert.equal(unitPoints('easy'), 250);
  assert.equal(unitPoints('master'), 1000);
});

test('T11 B3: the win bonus is never negative, and higher without mistakes and hints', () => {
  assert.equal(bonus({ elapsed: 1800, mistakes: 1, hintsUsed: 1 }), 3000);
  assert.equal(bonus({ elapsed: 1800, mistakes: 0, hintsUsed: 1 }), 3600);
  assert.equal(bonus({ elapsed: 1800, mistakes: 1, hintsUsed: 0 }), 3600);
  assert.equal(bonus({ elapsed: 1800 }), 4320);
  assert.equal(bonus({ elapsed: 3600 }), 0);
  assert.equal(bonus({ elapsed: 99999 }), 0);
});

test('T11 B4: all points are whole numbers', () => {
  for (let s = 0; s < 40; s++) {
    assert.ok(Number.isInteger(placementPoints('medium', s)));
    assert.ok(Number.isInteger(bonus({ elapsed: 700 + s })));
  }
});
