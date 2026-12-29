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

// Publishes a new version whose name is shown on the home screen.
function publish(name) {
  const file = path.join(root, 'js/screens/home.js');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll(/Offline Sudoku( \w+)?/g, `Offline Sudoku ${name}`));
  assert.equal(spawnSync('node', ['tools/precache.mjs'], { cwd: root }).status, 0);
}
const appCaches = async (page) => (await caches(page)).filter((name) => name.startsWith('offline-sudoku-'));
const address = (page) => page.url().split('?')[0];

async function closeAndOpen(page) {
  const [context, start] = [page.context(), address(page)];
  await page.close();
  await new Promise((done) => setTimeout(done, 500)); // nobody opens an app faster than this
  const next = await context.newPage();
  next.setDefaultTimeout(3000);
  await next.goto(start);
  await home(next);
  return next;
}

test('T03 A2: an update is saved while you play, and the next start shows it', async (t) => {
  let page = await app.open(t);
  await home(page);
  await saved(page);
  const [before] = await appCaches(page);
  await page.evaluate(() => window.caches.open('some-other-app'));
  publish('Two');

  await page.reload();
  await home(page);
  await page.tap('[data-level="easy"]');
  await page.waitForSelector('#app[data-screen="game"]');
  await until(page, async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting));

  // The files of the running version stay until the app is closed.
  assert.ok((await caches(page)).includes(before));
  await page.reload();
  await page.waitForSelector('#app[data-screen="game"]');
  await page.tap('[data-go="home"]');
  await home(page);
  assert.doesNotMatch(await page.innerText('#app'), /Two/);

  page = await closeAndOpen(page);
  assert.match(await page.innerText('#app'), /Offline Sudoku Two/);
  assert.equal((await appCaches(page)).length, 1);
  assert.ok((await caches(page)).includes('some-other-app'), 'caches of other apps are left alone');
});

test('T03 B3: an update that is cut off leaves the old version working, and arrives later', async (t) => {
  let page = await app.open(t);
  await home(page);
  await saved(page);
  publish('Three');

  // The network goes away in the middle of the download.
  const names = await caches(page);
  await page.reload();
  await home(page);
  await until(page, async (count) => (await window.caches.keys()).length > count, names.length);
  await page.context().setOffline(true);
  page = await closeAndOpen(page);
  assert.match(await page.innerText('#app'), /Offline Sudoku/);
  await page.tap('[data-level="easy"]');
  await page.waitForSelector('#app[data-screen="game"]');

  // Later, with a network: one start to download it, one to show it.
  await page.context().setOffline(false);
  page = await closeAndOpen(page);
  await until(page, async () => {
    const { active, waiting, installing } = await navigator.serviceWorker.getRegistration();
    return !installing && (waiting || (active.state === 'activated' && (await window.caches.keys()).length === 1));
  });
  page = await closeAndOpen(page);
  assert.match(await page.innerText('#app'), /Offline Sudoku Three/);
  assert.equal((await appCaches(page)).length, 1);
});
