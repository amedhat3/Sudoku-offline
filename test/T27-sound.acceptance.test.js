import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { act, almostDone, enter } from './helpers/play.js';
import { ears, heard, openWithEars } from './helpers/sound.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();

test('T27 A1: a digit, a note, a unit, a win and a loss each have their own sound', async (t) => {
  const sounds = {};
  const page = await openWithEars(app, t, { game: almostDone([2, 11, 12]) });
  await enter(page, 12, 1); // a given cell: nothing happens
  assert.equal(await heard(page), '');
  await act(page, 'notes');
  await enter(page, 11, 2);
  sounds.note = await heard(page);
  await act(page, 'notes');
  await enter(page, 2, 4);
  sounds.unit = await heard(page);
  await enter(page, 11, 2);
  sounds.won = await heard(page);
  assert.equal((await ears(page)).taps, 3, 'one light tap for each move');

  const other = await openWithEars(app, t, { game: sampleGame({ mistakes: 2 }), settings: { ...SETTINGS, mistakeLimit: true } });
  await enter(other, 2, 4);
  sounds.digit = await heard(other);
  await enter(other, 3, 2);
  sounds.lost = await heard(other);

  assert.ok(Object.values(sounds).every(Boolean), JSON.stringify(sounds));
  assert.equal(new Set(Object.values(sounds)).size, 5, JSON.stringify(sounds));
});
