import { test } from 'node:test';
import assert from 'node:assert/strict';
import { place, toggleNote, erase, undo } from '../js/core/game.js';
import { SOLUTION, SETTINGS, sampleGame } from './fixtures.js';

const types = (r) => r.events.map((e) => e.type);
// The sample, solved except for these cells.
const almost = (empty, changes) => sampleGame({
  values: [...SOLUTION].map((c, i) => (empty.includes(i) ? 0 : Number(c))),
  scoredUnits: [], ...changes,
});

test('T13 B1: undo restores notes and score, but not mistakes or hints', () => {
  const notes = Array(81).fill(0);
  notes[2] = 0b10;
  notes[3] = 0b10;
  const start = sampleGame({ notes, hintsUsed: 1 });
  const placed = place(start, 2, 1, SETTINGS).game;
  assert.equal(placed.notes[3], 0);
  const back = undo(placed).game;
  assert.deepEqual([back.values[2], back.notes[2], back.notes[3], back.score], [0, 0b10, 0b10, 0]);
  assert.equal(back.mistakes, 1);
  assert.equal(back.hintsUsed, 1);
  assert.equal(undo(back).game, back, 'nothing left to undo');
});

test('T13 B2: row, column, box and digit are each announced once', () => {
  // 40 completes row, column and box at once, and is the ninth of its digit.
  const start = almost([40, 1]);
  const r = place(start, 40, 5, SETTINGS);
  assert.deepEqual(types(r), ['placed', 'unitDone', 'unitDone', 'unitDone', 'digitDone']);
  assert.deepEqual(r.events.at(-1), { type: 'digitDone', digit: 5 });
  assert.equal(r.events[1].cells.length, 9);
  const again = place(erase(r.game, 40).game, 40, 5, SETTINGS);
  assert.deepEqual(types(again), ['placed']);
  assert.equal(again.game.score, r.game.score);
});

test('T13 B3: a full wrong grid sends fullButWrong and the game goes on', () => {
  const start = almost([0, 1]);
  start.givens = '0'.repeat(81);
  const r = place(place(start, 0, 3, SETTINGS).game, 1, 5, SETTINGS);
  assert.equal(types(r).at(-1), 'fullButWrong');
  assert.equal(r.game.status, 'playing');
  assert.ok(!types(r).includes('won'));
});

test('T13 B4: the third mistake ends the game only with mistakeLimit', () => {
  for (const [mistakeLimit, status] of [[true, 'lost'], [false, 'playing']]) {
    const s = { ...SETTINGS, mistakeLimit };
    let r = { game: sampleGame() };
    for (const digit of [1, 2, 1]) r = place(r.game, 2, digit, s);
    assert.equal(r.game.mistakes, 3);
    assert.equal(r.game.status, status);
    assert.equal(types(r).includes('lost'), mistakeLimit);
  }
  const late = place(sampleGame({ mistakes: 5 }), 2, 4, { ...SETTINGS, mistakeLimit: true });
  assert.equal(late.game.status, 'playing', 'a right digit never ends the game');
});

test('T13 B5: a finished game accepts no more moves', () => {
  const won = place(almost([2]), 2, 4, SETTINGS).game;
  assert.equal(won.status, 'won');
  for (const r of [place(won, 3, 1, SETTINGS), toggleNote(won, 3, 1), erase(won, 2), undo(won)]) assert.equal(r.game, won);
});

test('T13 B6: undoing and placing again quickly earns no extra points', () => {
  const slow = place(sampleGame({ elapsed: 100 }), 2, 4, SETTINGS).game;
  assert.equal(slow.score, 50);
  const again = place({ ...undo(slow).game, elapsed: 102 }, 2, 4, SETTINGS).game;
  assert.equal(again.score, 50);
});
