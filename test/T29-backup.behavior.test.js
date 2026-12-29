import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { savedData, useApp } from './helpers/app.js';
import { chooseFile, shareSheet } from './helpers/backup.js';
import { byId } from './helpers/play.js';
import { result } from './helpers/results.js';
import { SETTINGS } from './fixtures.js';

const app = useApp();
const backup = (changes) => JSON.stringify({ app: 'offline-sudoku', v: 1, settings: SETTINGS, game: null, results: [], ...changes });

test('T29 B1: import asks before replacing, and cancel changes nothing', async (t) => {
  const results = [result('hard', 1)];
  const page = await app.open(t, '?screen=settings', { storage: { results } });
  await chooseFile(page, backup());
  await byId(page, 'cancel').tap();
  assert.deepEqual(await savedData(page, 'results'), results);
  await chooseFile(page, backup()); // the same file can be chosen again
  await byId(page, 'confirm').tap();
  assert.deepEqual(await savedData(page, 'results'), []);
});

test('T29 B2: a wrong file shows a message and changes nothing', async (t) => {
  const results = [result('hard', 1)];
  const page = await app.open(t, '?screen=settings', { storage: { results } });
  for (const [text, message] of [
    ['holiday photo', /not an Offline Sudoku backup/], ['{"app":"other"}', /not an Offline Sudoku backup/],
    [backup({ results: 5 }), /damaged/], [backup({ v: 2 }), /newer version/],
  ]) {
    await chooseFile(page, text);
    assert.match(await byId(page, 'message-panel').innerText(), message);
    assert.equal(await byId(page, 'confirm').count(), 0);
    await byId(page, 'close').tap();
  }
  assert.deepEqual(await savedData(page, 'results'), results);
});

test('T29 B3: without a share sheet the file is downloaded, and closing the sheet is fine', async (t) => {
  const page = await app.open(t, '?screen=settings', { storage: { results: [result('hard', 1)] } });
  await page.evaluate(() => { for (const name of ['share', 'canShare']) Object.defineProperty(navigator, name, { value: undefined, configurable: true }); });
  const [download] = await Promise.all([page.waitForEvent('download'), byId(page, 'export').tap()]);
  assert.match(download.suggestedFilename(), /^sudoku-backup-.*\.json$/);
  assert.equal(JSON.parse(fs.readFileSync(await download.path(), 'utf8')).results.length, 1);

  await shareSheet(page);
  let extra = 0;
  page.on('download', () => extra++);
  await page.evaluate(() => { window.closeSheet = true; });
  await byId(page, 'export').tap();
  await page.waitForTimeout(300);
  assert.equal(extra, 0);
  assert.equal(await page.locator('dialog').count(), 0);
});
