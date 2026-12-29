import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, until, useApp } from './helpers/app.js';
import { chooseFile, shareSheet } from './helpers/backup.js';
import { act, byId, cell, enter, valueAt } from './helpers/play.js';

const app = useApp();

test('T31 A1: with the network off: new game, notes, hint, reopen, win, statistics, export and import', async (t) => {
  let page = await app.open(t);
  await byId(page, 'offline-ready').waitFor();
  const context = page.context();
  const start = page.url();
  await context.setOffline(true);
  const reopen = async () => {
    await page.close();
    page = await context.newPage();
    page.setDefaultTimeout(3000);
    await page.goto(start);
    await page.waitForSelector('#app[data-screen="home"]');
  };

  // Start on the plane, not before.
  await reopen();
  await page.tap('[data-level="easy"]');
  await page.waitForSelector('[data-cell]');
  let game = await savedData(page, 'game');
  const right = (i) => Number(game.solution[i]);
  const empty = () => game.values.flatMap((v, i) => (v ? [] : [i]));

  const [first] = empty();
  await act(page, 'notes');
  await enter(page, first, right(first));
  assert.equal(await cell(page, first).getAttribute('data-notes'), String(right(first)));
  await act(page, 'notes');
  await act(page, 'hint');
  game = await savedData(page, 'game');
  assert.equal(game.hintsUsed, 1);

  await reopen();
  await page.tap('[data-action="continue"]');
  await page.waitForSelector('[data-cell]');
  assert.deepEqual(await page.$$eval('[data-cell]', (l) => l.map((e) => Number(e.dataset.value))), game.values);

  for (const i of empty()) {
    await enter(page, i, right(i));
    assert.equal(await valueAt(page, i), right(i));
  }
  assert.match(await byId(page, 'end-panel').innerText(), /Solved[\s\S]*Hints\s*1/);
  await app.shot(page, 'T31-A1-solved');
  await byId(page, 'new-game').tap();

  const won = async () => {
    await page.tap('[data-go="stats"]');
    await page.waitForSelector('[data-stat="won"]');
    return page.innerText('[data-stat="won"]');
  };
  assert.equal(await won(), '1');

  await page.tap('[data-go="settings"]');
  await shareSheet(page);
  await byId(page, 'export').tap();
  await until(page, () => window.shared.length === 1);
  const { text } = await page.evaluate(() => window.shared[0]);
  await page.tap('[data-go="stats"]');
  await byId(page, 'reset').tap();
  await byId(page, 'confirm').tap();
  assert.equal(await won(), '0');
  await page.tap('[data-go="settings"]');
  await chooseFile(page, text);
  await byId(page, 'confirm').tap();
  assert.equal(await won(), '1');
});
