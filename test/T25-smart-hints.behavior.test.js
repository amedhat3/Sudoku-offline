import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TECHNIQUE_TEXT, getHint } from '../js/core/hints.js';
import { newGame, place } from '../js/core/game.js';
import { TECHNIQUE_NAMES, rate } from '../js/core/rater.js';
import { makeRng, pickPuzzle } from '../js/core/shuffle.js';
import { PACK } from '../js/data/puzzles.js';
import { savedData, useApp } from './helpers/app.js';
import { act, byId, cell, enter } from './helpers/play.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const smart = { ...SETTINGS, smartHints: true };
const open = async (t) => {
  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame(), settings: smart } });
  await page.waitForSelector('[data-cell]');
  return page;
};

test('T25 B1: every technique has its own text, and the hardest step is the one explained', () => {
  const texts = TECHNIQUE_NAMES.map((name) => TECHNIQUE_TEXT[name]);
  for (const [i, text] of texts.entries()) {
    assert.ok(text?.name && text.why.length > 40, `${TECHNIQUE_NAMES[i]} has no explanation`);
    assert.ok(text.why.split(/[.!?](\s|$)/).filter((s) => s?.trim()).length <= 2, `${TECHNIQUE_NAMES[i]}: two sentences at most`);
  }
  assert.equal(new Set(texts.map((x) => x.name)).size, texts.length);
  assert.equal(new Set(texts.map((x) => x.why)).size, texts.length);

  // Solve a master puzzle with hints: the hardest technique must come up, with its cells and text.
  const puzzle = pickPuzzle(PACK, 'master', makeRng(3));
  let game = newGame(puzzle);
  const seen = new Set();
  while (game.status === 'playing') {
    const hint = getHint(game, null);
    seen.add(hint.technique);
    assert.ok(hint.title && hint.text && hint.highlight.includes(hint.cell));
    assert.doesNotMatch(hint.text, /\d/, 'the text does not give the digit away');
    game = place(game, hint.cell, hint.digit, SETTINGS).game;
  }
  assert.ok(seen.has(rate(puzzle.givens).hardest), [...seen].join(' '));
});

test('T25 B2: closing the panel uses no hint and removes the marks', async (t) => {
  const page = await open(t);
  const marked = page.locator('[data-cell][data-state~="hint"]');
  await act(page, 'hint');
  await byId(page, 'cancel').tap();
  assert.equal(await byId(page, 'hint-panel').count(), 0);
  assert.equal(await marked.count(), 0);
  await act(page, 'hint');
  await cell(page, 0).tap(); // tapping the board closes it too
  assert.equal(await byId(page, 'hint-panel').count(), 0);
  const game = await savedData(page, 'game');
  assert.deepEqual([game.hintsUsed, game.history.length], [0, 0]);

  // A wrong digit is explained too, and shown only when the player accepts.
  await enter(page, 2, 1);
  await act(page, 'hint');
  assert.match(await byId(page, 'hint-panel').innerText(), /wrong/i);
  assert.equal(await marked.count(), 0);
  await byId(page, 'confirm').tap();
  assert.equal(await marked.getAttribute('data-cell'), '2');
  assert.equal((await savedData(page, 'game')).hintsUsed, 1);
});
