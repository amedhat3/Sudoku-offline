import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { sampleGame } from './fixtures.js';

const app = useApp();

test('T20 A1: Continue shows level and time and opens the saved game', async (t) => {
  const page = await app.open(t, '', { storage: { game: sampleGame({ elapsed: 754 }) } });
  const button = page.locator('[data-action="continue"]');
  assert.match(await button.innerText(), /Easy[\s\S]*12:34/);
  await app.shot(page, 'T20-A1-home-continue');
  await button.tap();
  await page.waitForSelector('#app[data-screen="game"]');
  assert.equal(await page.locator('[data-cell="0"]').getAttribute('data-value'), '5');
});

test('T20 A2: without a saved game there is no Continue, and a level starts a game', async (t) => {
  const page = await app.open(t);
  await page.waitForSelector('[data-level]');
  assert.equal(await page.locator('[data-action="continue"]').count(), 0);
  assert.deepEqual(await page.$$eval('[data-level]', (l) => l.map((e) => e.innerText.trim())), ['Easy', 'Medium', 'Hard', 'Expert', 'Master']);
  await app.shot(page, 'T20-A2-home-new');
  await page.tap('[data-level="expert"]');
  await page.waitForSelector('#app[data-screen="game"]');
  assert.match(await page.innerText('#app'), /Expert/);
});
