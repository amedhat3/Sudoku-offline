import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS, PEERS, candidates, conflicts } from '../js/core/grid.js';
import { SOLUTION, sampleGame } from './fixtures.js';

const empty = () => Array(81).fill(0);

test('T04 B1: 27 units of 9 cells, and 20 different peers per cell', () => {
  assert.equal(UNITS.length, 27);
  for (const u of UNITS) assert.equal(new Set(u).size, 9);
  assert.deepEqual(UNITS[0], [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(UNITS[9], [0, 9, 18, 27, 36, 45, 54, 63, 72]);
  assert.deepEqual(UNITS[26], [60, 61, 62, 69, 70, 71, 78, 79, 80]);
  assert.equal(PEERS.length, 81);
  PEERS.forEach((p, i) => {
    assert.equal(new Set(p).size, 20);
    assert.ok(!p.includes(i));
  });
});

test('T04 B2: a filled cell has no candidates, and a dead end gives 0', () => {
  assert.equal(candidates(sampleGame().values, 0), 0);
  const values = empty();
  [1, 2, 3, 4, 5, 6, 7, 8].forEach((d, i) => { values[i + 1] = d; });
  values[9] = 9;
  assert.equal(candidates(values, 0), 0);
});

test('T04 B3: conflicts reports every repeated digit and nothing else', () => {
  const found = (...cells) => {
    const values = empty();
    for (const c of cells) values[c] = 5;
    return [...conflicts(values)].sort((a, b) => a - b);
  };
  assert.deepEqual(found(0, 8), [0, 8], 'row');
  assert.deepEqual(found(0, 72), [0, 72], 'column');
  assert.deepEqual(found(0, 20), [0, 20], 'box');
  assert.deepEqual(found(0, 4, 8), [0, 4, 8], 'three in a row');
  assert.deepEqual(found(0, 12), [], 'not related');
  assert.equal(conflicts([...SOLUTION].map(Number)).size, 0);
  assert.equal(conflicts(empty()).size, 0);
});
