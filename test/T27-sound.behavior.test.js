import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { act, enter, valueAt } from './helpers/play.js';
import { ears, heard, openWithEars } from './helpers/sound.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();

test('T27 B1: nothing plays or vibrates when the settings are off', async (t) => {
  const page = await openWithEars(app, t, { game: sampleGame(), settings: { ...SETTINGS, sounds: false, vibration: false } });
  await enter(page, 2, 4);
  await act(page, 'undo');
  assert.deepEqual(await ears(page), { contexts: 0, tones: 0, taps: 0 });
  // Switched on during the game, it works at once.
  await page.tap('[data-go="settings"]');
  await page.tap('[data-setting="sounds"]');
  await page.tap('[data-go="game"]');
  await page.waitForSelector('[data-cell]');
  await enter(page, 2, 4);
  assert.ok(await heard(page));
  assert.equal((await ears(page)).taps, 0);
});

test('T27 B2: no sound is created before the first tap, and a stopped sound recovers', async (t) => {
  const page = await openWithEars(app, t, { game: sampleGame() });
  assert.equal((await ears(page)).contexts, 0);
  await enter(page, 2, 4);
  assert.equal((await ears(page)).contexts, 1);
  // iOS stops the sound after a phone call.
  await page.evaluate(() => {
    const { resume } = AudioContext.prototype;
    window.resumed = 0;
    AudioContext.prototype.resume = function again() { window.resumed++; return resume.call(this); };
    Object.defineProperty(BaseAudioContext.prototype, 'state', { get: () => 'interrupted' });
  });
  await enter(page, 3, 6);
  assert.equal(await page.evaluate(() => window.resumed), 1);
  assert.equal((await ears(page)).contexts, 1, 'one is enough for all sounds');
});

test('T27 B3: phones without vibration or audio work without errors, and hidden mistakes stay silent', async (t) => {
  const none = await openWithEars(app, t, { game: sampleGame() }, () => {
    delete window.AudioContext;
    Object.defineProperty(navigator, 'vibrate', { value: undefined });
  });
  await enter(none, 2, 4);
  assert.equal(await valueAt(none, 2), 4);
  const blocked = await openWithEars(app, t, { game: sampleGame() }, () => {
    window.AudioContext = class { constructor() { throw new Error('blocked'); } };
  });
  await enter(blocked, 2, 4);
  assert.equal(await valueAt(blocked, 2), 4);

  const page = await openWithEars(app, t, { game: sampleGame() });
  await enter(page, 2, 4);
  const right = await heard(page);
  await enter(page, 3, 2); // wrong, but the player does not know
  assert.equal(await heard(page), right);
  const checked = await openWithEars(app, t, { game: sampleGame(), settings: { ...SETTINGS, autoCheck: true } });
  await enter(checked, 3, 2);
  assert.notEqual(await heard(checked), right, 'a visible mistake has its own sound');
});
