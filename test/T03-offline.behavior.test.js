import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('T03 B1: sw-files.js lists every app file and is up to date', async () => {
  const { precacheSource } = await import('../tools/precache.mjs');
  const saved = fs.readFileSync('sw-files.js', 'utf8');
  assert.equal(saved, precacheSource('.'), 'run "npm run precache"');
  const onDisk = ['css', 'js', 'icons'].flatMap((dir) =>
    fs.readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name)));
  for (const f of ['index.html', 'manifest.webmanifest', ...onDisk]) assert.ok(saved.includes(`"${f}"`), `${f} is missing`);
  assert.doesNotMatch(saved, /docs\/|test\/|tools\//);
});

test('T03 B2: the manifest describes a full-screen app with relative addresses', () => {
  const m = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
  assert.equal(m.name, 'Offline Sudoku');
  assert.equal(m.display, 'standalone');
  assert.match(m.start_url, /^\.\//);
  assert.deepEqual(m.icons.map((i) => i.sizes).sort(), ['192x192', '512x512']);
  for (const i of m.icons) assert.ok(fs.existsSync(i.src), i.src);
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /rel="apple-touch-icon" href="icons\/icon-180\.png"/);
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
});
