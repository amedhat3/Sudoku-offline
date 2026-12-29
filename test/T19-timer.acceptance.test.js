import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { byId, cell } from './helpers/play.js';
import { openWithClock } from './helpers/time.js';
import { sampleGame } from './fixtures.js';

const app = useApp();
const time = (page) => byId(page, 'time').innerText();

test('T19 A1: Pause hides the board and stops the clock, Resume continues', async (t) => {
  const page = await openWithClock(app, t, { game: sampleGame({ elapsed: 60 }) });
  await page.clock.runFor(5000);
  assert.equal(await time(page), '1:05');
  await byId(page, 'pause').tap();
  assert.match(await byId(page, 'pause-panel').innerText(), /1:05[\s\S]*Easy|Easy[\s\S]*1:05/);
  assert.ok(await cell(page, 0).isHidden());
  await app.shot(page, 'T19-A1-pause');
  await page.clock.runFor(60000);
  await byId(page, 'resume').tap();
  await byId(page, 'pause-panel').waitFor({ state: 'hidden' });
  assert.ok(await cell(page, 0).isVisible());
  assert.equal(await time(page), '1:05');
  await page.clock.runFor(2000);
  assert.equal(await time(page), '1:07');
});

test('T19 A2: the time survives closing the app', async (t) => {
  const page = await openWithClock(app, t, { game: sampleGame({ elapsed: 3755 }) });
  await page.clock.runFor(5000);
  await page.reload();
  await page.waitForSelector('[data-cell]');
  assert.equal(await time(page), '1:02:40');
});
