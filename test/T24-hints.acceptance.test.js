import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, useApp } from './helpers/app.js';
import { act, valueAt } from './helpers/play.js';
import { SOLUTION, sampleGame } from './fixtures.js';

const app = useApp();

test('T24 A1: Hint fills one correct cell and the number left goes down', async (t) => {
  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame() } });
  await page.waitForSelector('[data-cell]');
  const left = () => page.innerText('[data-action="hint"] .badge');
  assert.equal(await left(), '3');
  await act(page, 'hint');
  assert.equal(await left(), '2');
  const { values, givens } = await savedData(page, 'game');
  const filled = values.flatMap((v, i) => (v && givens[i] === '0' ? [i] : []));
  assert.equal(filled.length, 1);
  assert.equal(await valueAt(page, filled[0]), Number(SOLUTION[filled[0]]));
  assert.match(await page.getAttribute(`[data-cell="${filled[0]}"]`, 'data-state'), /selected/, 'the player sees which one');
});
