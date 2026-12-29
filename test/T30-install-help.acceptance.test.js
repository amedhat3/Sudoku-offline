import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { useApp } from './helpers/app.js';
import { byId } from './helpers/play.js';

// A copy of the app in which one file is missing, so that saving all files fails.
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'install-'));
for (const f of fs.readdirSync('.')) {
  if (!['.git', 'docs', 'test', 'test-output', 'node_modules'].includes(f)) fs.cpSync(f, path.join(root, f), { recursive: true });
}
const list = path.join(root, 'sw-files.js');
const complete = fs.readFileSync(list, 'utf8');
fs.writeFileSync(list, complete.replace('"index.html"', '"index.html", "js/missing.js"'));
after(() => fs.rmSync(root, { recursive: true }));
const app = useApp();
const broken = useApp({ root });

test('T30 A1: a browser tab shows the steps, the Home Screen app does not', async (t) => {
  const tab = await app.open(t);
  const help = byId(tab, 'install-help');
  assert.match(await help.innerText(), /Share[\s\S]*Add to Home Screen/);
  assert.match(await help.innerText(), /Safari/, 'for browsers inside other apps');
  assert.match(await help.innerText(), /online/i, 'the new icon has to be opened once with a network');
  await app.shot(tab, 'T30-A1-help');

  const installed = await app.open(t, 'test/blank.html');
  await installed.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await installed.goto(new URL('../', installed.url()).href);
  await installed.waitForSelector('#app[data-screen="home"]');
  assert.equal(await byId(installed, 'install-help').count(), 0);

  const computer = await app.open(t, '', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140', isMobile: false, hasTouch: false });
  await computer.waitForSelector('#app[data-screen="home"]');
  assert.equal(await byId(computer, 'install-help').count(), 0);
});

test('T30 A2: "Ready for offline use" appears only after all files are saved', async (t) => {
  const page = await broken.open(t, '', { allowErrors: true });
  await page.waitForSelector('#app[data-screen="home"]');
  await page.waitForTimeout(1000);
  assert.ok(await byId(page, 'offline-ready').isHidden(), 'one file is missing');

  fs.writeFileSync(list, complete);
  await page.reload();
  await byId(page, 'offline-ready').waitFor();
  assert.match(await byId(page, 'offline-ready').innerText(), /ready for offline use/i);
  const [saved, needed] = await page.evaluate(async () => {
    const source = await (await fetch('sw-files.js')).text();
    const files = new Function('self', `${source}; return self.APP_FILES;`)({});
    const cache = await caches.open((await caches.keys())[0]);
    return [(await cache.keys()).length, files.length];
  });
  assert.equal(saved, needed);
});
