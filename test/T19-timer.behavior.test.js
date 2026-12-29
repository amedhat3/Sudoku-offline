import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, useApp } from './helpers/app.js';
import { byId } from './helpers/play.js';
import { openWithClock, setHidden } from './helpers/time.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();
const elapsed = async (page) => (await savedData(page, 'game')).elapsed;

test('T19 B1: going to the background pauses and saves, a frozen phone adds no time', async (t) => {
  const page = await openWithClock(app, t, { game: sampleGame() });
  await page.clock.runFor(3000);
  await setHidden(page, true);
  assert.equal(await elapsed(page), 3);
  await page.clock.fastForward(3600_000);
  await setHidden(page, false);
  assert.ok(await byId(page, 'pause-panel').isVisible(), 'waits for the player');
  await byId(page, 'resume').tap();
  await page.clock.fastForward(3600_000); // frozen without any warning
  await page.clock.runFor(1000);
  await setHidden(page, true);
  assert.ok(await elapsed(page) <= 6, `${await elapsed(page)} seconds`);
});

test('T19 B2: with the timer off the clock is hidden but counts', async (t) => {
  const page = await openWithClock(app, t, { game: sampleGame(), settings: { ...SETTINGS, timer: false } });
  assert.ok(await byId(page, 'time').isHidden());
  await page.clock.runFor(4000);
  await byId(page, 'pause').tap();
  assert.equal(await elapsed(page), 4);
  assert.doesNotMatch(await byId(page, 'pause-panel').innerText(), /0:04/);
});

test('T19 B3: the screen stays on only while playing and with autoLock off', async (t) => {
  const fakeLock = () => {
    window.locks = 0;
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.locks++; return { release: async () => { window.locks--; } }; } } });
  };
  const locks = (page) => page.evaluate(() => window.locks);
  const page = await openWithClock(app, t, { game: sampleGame() }, fakeLock);
  assert.equal(await locks(page), 1);
  await byId(page, 'pause').tap();
  assert.equal(await locks(page), 0);
  await byId(page, 'resume').tap();
  assert.equal(await locks(page), 1);
  await page.tap('[data-go="home"]');
  await page.waitForSelector('#app[data-screen="home"]');
  assert.equal(await locks(page), 0);

  const locking = await openWithClock(app, t, { game: sampleGame(), settings: { ...SETTINGS, autoLock: true } }, fakeLock);
  assert.equal(await locks(locking), 0);

  const refused = await openWithClock(app, t, { game: sampleGame() }, () => {
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { throw new Error('low battery'); } } });
  });
  assert.ok(await byId(refused, 'time').isVisible(), 'the game works without it');
});
