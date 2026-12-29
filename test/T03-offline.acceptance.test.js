import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { useApp } from './helpers/app.js';

// A copy of the app, so that a test can publish an "update".
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'offline-'));
for (const f of fs.readdirSync('.')) {
  if (!['.git', 'docs', 'test', 'test-output', 'node_modules'].includes(f)) fs.cpSync(f, path.join(root, f), { recursive: true });
}
after(() => fs.rmSync(root, { recursive: true }));
const app = useApp({ root });

const home = (page) => page.waitForSelector('#app[data-screen="home"]');
const caches = (page) => page.evaluate(() => window.caches.keys());
const saved = (page) => page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated');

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

test('T03 A2: an update arrives on the next visits and the old cache is gone', async (t) => {
  const page = await app.open(t);
  await home(page);
  await saved(page);
  const [before] = await caches(page);
  await page.evaluate(() => window.caches.open('some-other-app'));

  const file = path.join(root, 'js/screens/home.js');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll('Offline Sudoku', 'Offline Sudoku 2'));
  assert.equal(spawnSync('node', ['tools/precache.mjs'], { cwd: root }).status, 0);

  // This visit still shows the saved version and loads the update in the background.
  await page.reload();
  await home(page);
  assert.doesNotMatch(await page.innerText('#app'), /Sudoku 2/);
  await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.waiting);

  await page.reload();
  await page.getByText('Offline Sudoku 2').waitFor();
  const now = await caches(page);
  assert.ok(!now.includes(before), 'old version is removed');
  assert.equal(now.length, 2);
  assert.ok(now.includes('some-other-app'), 'caches of other apps are left alone');
});
