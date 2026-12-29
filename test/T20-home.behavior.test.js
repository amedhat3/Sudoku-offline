import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, useApp } from './helpers/app.js';
import { byId } from './helpers/play.js';
import { sampleGame } from './fixtures.js';

const app = useApp();

test('T20 B1: a new game asks first when one is unfinished', async (t) => {
  const page = await app.open(t, '', { storage: { game: sampleGame() } });
  await page.tap('[data-level="hard"]');
  await byId(page, 'cancel').tap();
  assert.equal((await savedData(page, 'game')).id, 'sample');
  assert.equal(await page.getAttribute('#app', 'data-screen'), 'home');
  await page.tap('[data-level="hard"]');
  await byId(page, 'confirm').tap();
  await page.waitForSelector('#app[data-screen="game"]');
  assert.equal((await savedData(page, 'game')).level, 'hard');

  const done = await app.open(t, '', { storage: { game: sampleGame({ status: 'won' }) } });
  assert.equal(await done.locator('[data-action="continue"]').count(), 0);
  await done.locator('[data-level="easy"]').dblclick();
  await done.waitForSelector('#app[data-screen="game"]');
  assert.equal((await savedData(done, 'results')).length, 1, 'a double tap starts one game');
});

test('T20 B2: the tabs open their screens and mark the current one', async (t) => {
  const page = await app.open(t);
  const current = () => page.locator('nav [aria-current="page"]').getAttribute('data-go');
  assert.equal(await current(), 'home');
  assert.deepEqual(await page.$$eval('nav [data-go]', (l) => l.map((e) => e.innerText.trim())), ['Home', 'Statistics', 'Settings']);
  for (const name of ['stats', 'settings']) {
    await page.tap(`nav [data-go="${name}"]`);
    await page.waitForSelector(`#app[data-screen="${name}"]`);
    await page.tap('[data-go="home"]');
    await page.waitForSelector('#app[data-screen="home"]');
  }
  const nav = await page.locator('nav').boundingBox();
  const height = await page.evaluate(() => innerHeight);
  assert.ok(Math.abs(nav.y + nav.height - height) < 2, 'the tabs are at the bottom');
});
