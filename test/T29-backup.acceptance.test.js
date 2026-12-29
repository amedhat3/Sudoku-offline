import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedData, until, useApp } from './helpers/app.js';
import { chooseFile, shareSheet } from './helpers/backup.js';
import { byId } from './helpers/play.js';
import { result } from './helpers/results.js';
import { SETTINGS, sampleGame } from './fixtures.js';

const app = useApp();

test('T29 A1: export, a new phone and import bring back the same data', async (t) => {
  const storage = {
    results: [result('hard', 3), result('easy', 1), result('easy', 0, { result: 'playing', finishedAt: null })],
    settings: { ...SETTINGS, timer: false, mistakeLimit: true }, game: sampleGame({ score: 777 }),
  };
  const old = await app.open(t, '?screen=settings', { storage });
  await shareSheet(old);
  await byId(old, 'export').tap();
  await until(old, () => window.shared.length === 1);
  const file = await old.evaluate(() => window.shared[0]);
  assert.match(file.name, /^sudoku-backup-\d{4}-\d\d-\d\d\.json$/);

  const phone = await app.open(t, '?screen=settings');
  await chooseFile(phone, file.text);
  assert.match(await byId(phone, 'confirm-panel').innerText(), /3 games/);
  await app.shot(phone, 'T29-A1-import');
  await byId(phone, 'confirm').tap();
  for (const name of Object.keys(storage)) assert.deepEqual(await savedData(phone, name), storage[name], name);
  // Works at once, without a restart.
  await until(phone, () => !document.querySelector('[data-setting="timer"]').checked);
  await phone.tap('[data-go="stats"]');
  assert.equal(await phone.innerText('[data-stat="started"]'), '2');
});
