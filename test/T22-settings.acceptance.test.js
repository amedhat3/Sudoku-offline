import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { byId, cell, enter } from './helpers/play.js';
import { sampleGame } from './fixtures.js';

const app = useApp();
const box = (page, name) => page.locator(`[data-setting="${name}"]`);

test('T22 A1: a changed setting is still changed after a restart', async (t) => {
  const page = await app.open(t, '?screen=settings');
  assert.equal(await box(page, 'mistakeLimit').isChecked(), false);
  await page.getByText('Mistake limit').tap(); // the whole row works, not only the switch
  assert.equal(await box(page, 'mistakeLimit').isChecked(), true);
  await app.shot(page, 'T22-A1-settings');
  await page.reload();
  assert.equal(await box(page, 'mistakeLimit').isChecked(), true);
  assert.equal(await box(page, 'autoCheck').isChecked(), false, 'others stay');
});

test('T22 A2: settings opened from a game lead back to it and apply at once', async (t) => {
  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame() } });
  await page.waitForSelector('[data-cell]');
  await enter(page, 2, 1);
  assert.doesNotMatch(await cell(page, 2).getAttribute('data-state'), /mistake/);
  await page.tap('[data-go="settings"]');
  await page.waitForSelector('#app[data-screen="settings"]');
  await box(page, 'autoCheck').tap();
  await box(page, 'timer').tap();
  await page.tap('[data-go="game"]');
  await page.waitForSelector('[data-cell]');
  assert.match(await cell(page, 2).getAttribute('data-state'), /mistake/, 'a mistake made earlier shows up');
  assert.ok(await byId(page, 'time').isHidden());
});
