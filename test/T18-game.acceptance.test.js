import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, useApp } from './helpers/app.js';
import { act, byId, cell, enter, valueAt } from './helpers/play.js';
import { sampleGame } from './fixtures.js';

const app = useApp();
const firstEmpty = (page) => page.$eval('[data-cell][data-value="0"]', (e) => Number(e.dataset.cell));

test('T18 A1: a player starts a hard game, places a digit, adds a note and undoes', async (t) => {
  const page = await app.open(t, '?screen=game&level=hard');
  await page.waitForSelector('[data-cell]');
  assert.match(await page.innerText('#app'), /Hard/);
  const i = await firstEmpty(page);
  await enter(page, i, 5);
  assert.equal(await valueAt(page, i), 5);
  await act(page, 'undo');
  assert.equal(await valueAt(page, i), 0);
  await act(page, 'notes');
  await page.tap('[data-digit="5"]');
  await page.tap('[data-digit="7"]');
  assert.equal(await cell(page, i).getAttribute('data-notes'), '5 7');
  await act(page, 'erase');
  assert.equal(await cell(page, i).getAttribute('data-notes'), '');
});

test('T18 A2: closing and reopening continues the same game', async (t) => {
  const page = await app.open(t, '?screen=game&level=hard');
  await page.waitForSelector('[data-cell]');
  await enter(page, await firstEmpty(page), 5);
  const before = await page.$$eval('[data-cell]', (l) => l.map((e) => e.dataset.value).join(''));
  await page.reload();
  await page.waitForSelector('[data-cell]');
  assert.equal(await page.$$eval('[data-cell]', (l) => l.map((e) => e.dataset.value).join('')), before);
  assert.equal((await savedData(page, 'results')).length, 1, 'no second game was started');
});

test('T18 A3: the header shows score, difficulty and best score this month', async (t) => {
  const now = new Date().toISOString();
  const results = [{ id: 'easy-1', level: 'easy', startedAt: now, finishedAt: now, elapsed: 60, score: 27321, mistakes: 0, hintsUsed: 0, result: 'won' }];
  const page = await app.open(t, '?screen=game', { storage: { results, game: sampleGame({ score: 4242, elapsed: 65 }) } });
  await byId(page, 'score').waitFor();
  assert.equal(await byId(page, 'score').innerText(), '4,242');
  const text = await page.innerText('#app');
  assert.match(text, /Easy/);
  assert.match(text, /27,321/);
  await enter(page, 2, 4);
  assert.equal(await byId(page, 'score').innerText(), '4,292');
  await app.shot(page, 'T18-A3-game');
});
