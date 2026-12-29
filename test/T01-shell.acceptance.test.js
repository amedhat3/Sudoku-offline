import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';

const app = useApp();

test('T01 A1: the home screen shows the app name', async (t) => {
  const page = await app.open(t);
  await page.waitForSelector('#app[data-screen="home"]');
  assert.match(await page.innerText('#app'), /Offline Sudoku/);
  assert.equal(await page.title(), 'Offline Sudoku');
  await app.shot(page, 'T01-A1-home');
});

test('T01 A2: an unknown screen says "Coming soon" and leads back home', async (t) => {
  const page = await app.open(t, '?screen=nothing-here');
  await page.getByText('Coming soon').waitFor();
  await app.shot(page, 'T01-A2-coming-soon');
  await page.tap('[data-go="home"]');
  await page.waitForSelector('#app[data-screen="home"]');
});

test('T01 A3: the page fits an iPhone and does not zoom on double-tap', async (t) => {
  const page = await app.open(t, '', { viewport: { width: 320, height: 568 } });
  await page.waitForSelector('#app[data-screen="home"]');
  const look = await page.evaluate(() => ({
    // Not innerWidth: a phone zooms out to fit a wide page, which would hide the problem.
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    touch: getComputedStyle(document.body).touchAction,
    viewport: document.querySelector('meta[name=viewport]')?.content ?? '',
  }));
  assert.ok(look.overflow <= 0, `page is ${look.overflow}px too wide`);
  assert.equal(look.touch, 'manipulation');
  assert.match(look.viewport, /width=device-width/);
  assert.match(look.viewport, /viewport-fit=cover/);
});
