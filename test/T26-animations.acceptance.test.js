import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { cellsOf, openRecorded, played } from './helpers/effects.js';
import { almostDone, byId, enter } from './helpers/play.js';
import { SOLUTION } from './fixtures.js';

const app = useApp();

test('T26 A1: completing a row plays the wave, two units at once show a message', async (t) => {
  const row = await openRecorded(app, t, { game: almostDone([2, 11]) });
  await enter(row, 2, 4);
  const list = await played(row);
  assert.deepEqual(cellsOf(list, 'wave'), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(cellsOf(list, 'pulse'), [...SOLUTION].flatMap((c, i) => (c === '4' ? [i] : [])), 'the ninth 4');
  assert.equal(cellsOf(list, 'points').length, 1);
  assert.equal(await byId(row, 'toast').count(), 0, 'one unit is not special');

  const two = await openRecorded(app, t, { game: almostDone([2, 29]) });
  await enter(two, 2, 4);
  assert.match(await byId(two, 'toast').innerText(), /two/i);
  await app.shot(two, 'T26-A1-two-units');
});
