import { test } from 'node:test';
import assert from 'node:assert/strict';
import { place, toggleNote, erase } from '../js/core/game.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const types = (r) => r.events.map((e) => e.type);
const freeze = (o) => { Object.values(o).forEach((v) => typeof v === 'object' && v && freeze(v)); return Object.freeze(o); };

test('T12 B1: givens cannot be changed, erased or given notes', () => {
  const game = sampleGame();
  for (const r of [place(game, 0, 9, SETTINGS), erase(game, 0), toggleNote(game, 0, 1)]) {
    assert.equal(r.game, game);
    assert.deepEqual(r.events, []);
  }
});

test('T12 B2: placing clears notes in the cell, and in peers only with autoRemoveNotes', () => {
  const notes = Array(81).fill(0);
  notes[2] = 0b10110; // 1, 2, 4
  notes[3] = 0b110; // same row: 1, 2
  notes[11] = 0b100; // same box: 2
  notes[80 - 9] = 0b100; // not related
  const on = place(sampleGame({ notes }), 2, 2, SETTINGS).game;
  assert.deepEqual([on.notes[2], on.notes[3], on.notes[11], on.notes[71]], [0, 0b10, 0, 0b100]);
  const off = place(sampleGame({ notes }), 2, 2, { ...SETTINGS, autoRemoveNotes: false }).game;
  assert.deepEqual([off.notes[2], off.notes[3], off.notes[11]], [0, 0b110, 0b100]);
});

test('T12 B3: a cell earns points once, and none while the digit is a duplicate', () => {
  let r = place(sampleGame(), 2, 5, SETTINGS); // 5 is already in row 1
  assert.equal(r.events[0].points, 0);
  assert.equal(r.game.score, 0);
  r = place(r.game, 2, 4, SETTINGS);
  assert.equal(r.game.score, 100);
  r = place(erase(r.game, 2).game, 2, 4, SETTINGS);
  assert.equal(r.events[0].points, 0);
  assert.equal(r.game.score, 100);
});

test('T12 B4: hidden mistakes are counted but never revealed', () => {
  const wrong = place(sampleGame(), 2, 1, SETTINGS); // allowed there, but the solution is 4
  const right = place(sampleGame(), 2, 4, SETTINGS);
  assert.equal(wrong.game.mistakes, 1);
  assert.equal(right.game.mistakes, 0);
  assert.deepEqual(types(wrong), types(right));
  assert.equal(wrong.events[0].points, right.events[0].points);
  for (const setting of ['autoCheck', 'mistakeLimit']) {
    const shown = place(sampleGame(), 2, 1, { ...SETTINGS, [setting]: true });
    assert.deepEqual(shown.events[1], { type: 'mistake', cell: 2 }, setting);
  }
});

test('T12 B5: the game passed in is never changed', () => {
  const notes = Array(81).fill(0b111110);
  const game = freeze(sampleGame({ notes }));
  place(game, 2, 4, SETTINGS);
  toggleNote(game, 2, 4);
  erase(game, 2);
});

test('T12 B6: moves that change nothing leave no undo step', () => {
  const { game } = place(sampleGame(), 2, 1, SETTINGS);
  assert.equal(game.history.length, 1);
  for (const r of [place(game, 2, 1, SETTINGS), toggleNote(game, 2, 3), erase(game, 3)]) {
    assert.equal(r.game, game, 'same digit again, note in a filled cell, erase an empty cell');
    assert.deepEqual(r.events, []);
  }
});
