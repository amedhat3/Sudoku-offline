import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyHint, getHint } from '../js/core/hints.js';
import { erase, newGame, place, undo } from '../js/core/game.js';
import { PEERS, UNITS_OF, UNITS } from '../js/core/grid.js';
import { makeRng, pickPuzzle } from '../js/core/shuffle.js';
import { PACK } from '../js/data/puzzles.js';
import { savedData, useApp } from './helpers/app.js';
import { act, enter, valueAt } from './helpers/play.js';
import { SETTINGS, SOLUTION, sampleGame } from './fixtures.js';

const app = useApp();
const right = (i) => Number(SOLUTION[i]);
// The digits that fit in a cell, worked out without the app's own code.
const fits = (values, i) => (values[i] ? [] : [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !PEERS[i].some((p) => values[p] === d)));

test('T24 B1: with a wrong digit on the board the hint points to it instead', async (t) => {
  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame() } });
  await page.waitForSelector('[data-cell]');
  await enter(page, 2, 1);
  await page.tap('[data-cell="40"]');
  await act(page, 'hint');
  assert.match(await page.getAttribute('[data-cell="2"]', 'data-state'), /hint/);
  const game = await savedData(page, 'game');
  assert.equal(game.values[2], 1, 'the digit stays, the player decides');
  assert.equal(game.values.filter(Boolean).length, sampleGame().values.filter(Boolean).length + 1);
  assert.equal(game.hintsUsed, 1);
  await act(page, 'hint');
  assert.equal((await savedData(page, 'game')).hintsUsed, 1, 'pointing to the same digit again is free');
  await page.tap('[data-cell="40"]');
  assert.doesNotMatch(await page.getAttribute('[data-cell="2"]', 'data-state'), /hint/, 'the mark goes away');
});

test('T24 B2: the fourth hint does nothing', async (t) => {
  let game = sampleGame({ hintsUsed: 3 });
  assert.equal(applyHint(game, getHint(game, null), SETTINGS).game, game);

  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame() } });
  await page.waitForSelector('[data-cell]');
  for (let n = 0; n < 3; n++) await act(page, 'hint');
  game = await savedData(page, 'game');
  assert.equal(game.hintsUsed, 3);
  assert.ok(await page.isDisabled('[data-action="hint"]'));
  await page.locator('[data-action="hint"]').dispatchEvent('click');
  assert.deepEqual((await savedData(page, 'game')).values, game.values);
});

test('T24 B3: the hint uses the easiest next step, and the selected cell when that is easy', () => {
  // Hints alone solve a master puzzle, always with the right digit and never harder than needed.
  let game = newGame(pickPuzzle(PACK, 'master', makeRng(7)));
  while (game.status === 'playing') {
    const hint = getHint(game, null);
    assert.equal(hint.kind, 'place');
    assert.equal(hint.digit, Number(game.solution[hint.cell]));
    assert.equal(game.values[hint.cell], 0);
    const single = game.values.some((_, i) => fits(game.values, i).length === 1);
    assert.equal(hint.technique === 'nakedSingle', single, `${hint.technique} while a naked single ${single ? 'exists' : 'does not exist'}`);
    game = applyHint({ ...game, hintsUsed: 0 }, hint, SETTINGS).game;
  }
  assert.equal(game.status, 'won');

  const start = sampleGame();
  const easy = start.values.flatMap((v, i) => {
    const alone = (d) => UNITS_OF[i].some((u) => UNITS[u].filter((c) => fits(start.values, c).includes(d)).length === 1);
    return !v && (fits(start.values, i).length === 1 || fits(start.values, i).some(alone)) ? [i] : [];
  });
  assert.ok(easy.length > 3);
  for (const i of easy) assert.equal(getHint(start, i).cell, i);
  assert.notEqual(getHint(start, 0).cell, 0, 'a given is never the answer');
});

test('T24 B4: a hinted cell earns no points, also after undo or erase', () => {
  const first = place(sampleGame(), 2, right(2), SETTINGS).game;
  const { cell, digit } = getHint(first, null);
  const hinted = applyHint(first, getHint(first, null), SETTINGS);
  assert.equal(hinted.events[0].points, 0);
  assert.equal(hinted.game.score, first.score);

  const erased = erase(hinted.game, cell).game;
  assert.equal(place(erased, cell, digit, SETTINGS).game.score, first.score);

  const undone = undo(hinted.game).game;
  assert.equal(undone.values[cell], 0);
  assert.equal(undone.hintsUsed, 1, 'undo does not give the hint back');
  const start = undo(undone).game; // also takes back the move before the hint
  assert.deepEqual([start.score, start.values[2]], [0, 0]);
  assert.equal(place(start, cell, digit, SETTINGS).game.score, 0);
  assert.ok(place(start, 2, right(2), SETTINGS).game.score > 0, 'other cells still count');
});
