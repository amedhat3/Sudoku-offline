import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, place, toggleNote, erase } from '../js/core/game.js';
import { GIVENS, SOLUTION, SETTINGS } from './fixtures.js';

test('T12 A1: a player can place, change and erase digits and use notes', () => {
  let game = newGame({ id: 'easy-1', level: 'easy', givens: GIVENS, solution: SOLUTION }, new Date('2026-01-05T10:00:00Z'));
  assert.equal(game.status, 'playing');
  assert.equal(game.startedAt, '2026-01-05T10:00:00.000Z');
  assert.equal(game.values.join(''), GIVENS);

  ({ game } = toggleNote(game, 2, 1));
  ({ game } = toggleNote(game, 2, 4));
  assert.equal(game.notes[2], 0b10010);
  ({ game } = toggleNote(game, 2, 1));
  assert.equal(game.notes[2], 0b10000);

  let events;
  ({ game, events } = place(game, 2, 2, SETTINGS));
  assert.equal(game.values[2], 2);
  assert.deepEqual(events[0], { type: 'placed', cell: 2, digit: 2, points: 100 });
  ({ game } = place(game, 2, 4, SETTINGS));
  assert.equal(game.values[2], 4);
  ({ game } = erase(game, 2));
  assert.equal(game.values[2], 0);
});
