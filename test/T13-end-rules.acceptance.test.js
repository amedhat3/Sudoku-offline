import { test } from 'node:test';
import assert from 'node:assert/strict';
import { place, toggleNote, undo } from '../js/core/game.js';
import { GIVENS, SOLUTION, SETTINGS, sampleGame } from './fixtures.js';

const EMPTY = [...GIVENS].flatMap((c, i) => (c === '0' ? [i] : []));

test('T13 A1: filling the sample correctly ends in a win with a bonus', () => {
  let game = sampleGame({ elapsed: 600 });
  let events = [];
  let before = 0;
  for (const cell of EMPTY) {
    assert.equal(game.status, 'playing');
    before = game.score;
    ({ game, events } = place(game, cell, Number(SOLUTION[cell]), SETTINGS));
  }
  assert.equal(game.status, 'won');
  assert.equal(events.at(-1).type, 'won');
  assert.equal(game.mistakes, 0);
  assert.ok(game.score - before >= 50 * 50 * 1.44, 'bonus for 10 minutes without mistakes and hints');
});

test('T13 A2: undoing every move brings back the starting board', () => {
  let game = sampleGame();
  ({ game } = toggleNote(game, 3, 2));
  ({ game } = toggleNote(game, 11, 2));
  for (const cell of EMPTY.slice(0, 20)) ({ game } = place(game, cell, Number(SOLUTION[cell]), SETTINGS));
  while (game.history.length) ({ game } = undo(game));
  assert.deepEqual(game, sampleGame());
});
