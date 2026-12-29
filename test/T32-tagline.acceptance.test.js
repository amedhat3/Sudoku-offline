import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { byId } from './helpers/play.js';

const app = useApp();

test('T32 A1: the home screen shows the new line and the old one is gone', async (t) => {
  const page = await app.open(t);
  await page.waitForSelector('#app[data-screen="home"]');
  const text = await page.innerText('#app');
  assert.ok(text.includes('No ads, no tracking, no cookies. Just fun! 🎉'), text);
  assert.doesNotMatch(text, /Play anywhere/);

  // On an iPhone SE the levels still fit, once the install help is closed.
  await page.setViewportSize({ width: 375, height: 647 });
  await byId(page, 'help-close').tap();
  const [level, tabs] = await page.evaluate(() => [
    document.querySelector('[data-level="master"]').getBoundingClientRect().bottom, document.querySelector('nav').getBoundingClientRect().top]);
  assert.ok(level <= tabs, `the last level ends at ${level}, the tabs start at ${tabs}`);
  await app.shot(page, 'T32-A1-home');
});
