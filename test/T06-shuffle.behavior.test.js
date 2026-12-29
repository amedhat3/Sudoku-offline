import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, shuffle, pickPuzzle } from '../js/core/shuffle.js';
import { countSolutions } from '../js/core/solver.js';
import { conflicts } from '../js/core/grid.js';
import { GIVENS } from './fixtures.js';

const givensIn = (grid) => [...grid].filter((c) => c !== '0').length;

test('T06 B1: 100 shuffles keep the number of givens and exactly one solution', () => {
  const rng = makeRng(7);
  for (let i = 0; i < 100; i++) {
    const grid = shuffle(GIVENS, rng);
    assert.equal(givensIn(grid), givensIn(GIVENS));
    assert.equal(countSolutions(grid), 1);
  }
});

test('T06 B2: the same seed gives the same puzzle, another seed another one', () => {
  assert.equal(shuffle(GIVENS, makeRng(42)), shuffle(GIVENS, makeRng(42)));
  assert.notEqual(shuffle(GIVENS, makeRng(42)), shuffle(GIVENS, makeRng(43)));
  const r = makeRng(5)();
  assert.ok(r >= 0 && r < 1);
});

test('T06 B3: the puzzle has the asked level and a solution that fits', () => {
  const p = pickPuzzle({ hard: [GIVENS] }, 'hard', makeRng(3));
  assert.equal(p.level, 'hard');
  assert.equal(p.id, 'hard-0');
  assert.match(p.solution, /^[1-9]{81}$/);
  assert.equal(conflicts([...p.solution].map(Number)).size, 0);
  [...p.givens].forEach((c, i) => c !== '0' && assert.equal(c, p.solution[i]));
  assert.throws(() => pickPuzzle({ hard: [GIVENS] }, 'silly', makeRng(3)), /silly/);
});

test('T06 B4: recent puzzles are avoided while others are left', () => {
  const pack = { easy: [GIVENS, GIVENS, GIVENS] };
  const rng = makeRng(9);
  for (let i = 0; i < 20; i++) assert.equal(pickPuzzle(pack, 'easy', rng, ['easy-0', 'easy-2']).id, 'easy-1');
  assert.ok(pickPuzzle(pack, 'easy', rng, ['easy-0', 'easy-1', 'easy-2']), 'still gives a puzzle');
});
