import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { until, useApp } from './helpers/app.js';

// A copy of the app, so that a test can publish an "update".
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'offline-'));
for (const f of fs.readdirSync('.')) {
  if (!['.git', 'docs', 'test', 'test-output', 'node_modules'].includes(f)) fs.cpSync(f, path.join(root, f), { recursive: true });
}
after(() => fs.rmSync(root, { recursive: true }));
const app = useApp({ root });

const home = (page) => page.waitForSelector('#app[data-screen="home"]');
const caches = (page) => page.evaluate(() => window.caches.keys());
const saved = (page) => until(page, async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated');

test('T03 A1: after one visit the app opens with the network off', async (t) => {
  const page = await app.open(t);
  await home(page);
  await saved(page);
  await page.context().setOffline(true);
  await page.reload();
  await home(page);
  assert.match(await page.innerText('#app'), /Offline Sudoku/);
  await page.goto(`${page.url().split('?')[0]}?screen=nothing-here`);
  await page.getByText('Coming soon').waitFor();
});

test('T03 A2: an update waits for the next start, and then the old cache is gone', async (t) => {
  let page = await app.open(t);
  await home(page);
  await saved(page);
  const [before] = await caches(page);
  await page.evaluate(() => window.caches.open('some-other-app'));

  const file = path.join(root, 'js/screens/home.js');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll('Offline Sudoku', 'Offline Sudoku 2'));
  assert.equal(spawnSync('node', ['tools/precache.mjs'], { cwd: root }).status, 0);

  // This visit still runs the saved version, also after the update has arrived.
  await page.reload();
  await home(page);
  await until(page, async (old) => (await window.caches.keys()).some((k) => k.startsWith('offline-sudoku-') && k !== old), before);
  assert.doesNotMatch(await page.innerText('#app'), /Sudoku 2/);
  await page.tap('[data-level="easy"]');
  await page.waitForSelector('#app[data-screen="game"]');

  // Close the app and open it again.
  const context = page.context();
  const address = page.url().split('?')[0];
  await page.close();
  page = await context.newPage();
  await page.goto(address);
  await until(page, async (old) => !(await window.caches.has(old)), before);
  await page.reload();
  await page.getByText('Offline Sudoku 2').waitFor({ timeout: 3000 });
  assert.equal((await caches(page)).length, 2);
  assert.ok((await caches(page)).includes('some-other-app'), 'caches of other apps are left alone');
});
