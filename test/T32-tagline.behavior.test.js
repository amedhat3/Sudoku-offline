import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { act, almostDone, byId, enter } from './helpers/play.js';

const app = useApp();

test('T32 B1: playing a game sets no cookies and contacts no other server', async (t) => {
  const page = await app.open(t, 'test/blank.html', { storage: { game: almostDone([2, 11, 29]) } });
  const home = new URL('../', page.url());
  const hosts = new Set();
  page.context().on('request', (request) => hosts.add(new URL(request.url()).host));
  await page.goto(home.href);
  await byId(page, 'offline-ready').waitFor();
  await page.tap('[data-action="continue"]');
  await page.waitForSelector('[data-cell]');
  await act(page, 'hint');
  for (const [i, digit] of [[2, 4], [11, 2], [29, 9]]) {
    if (await page.getAttribute(`[data-cell="${i}"]`, 'data-value') === '0') await enter(page, i, digit);
  }
  await byId(page, 'end-panel').waitFor();
  await byId(page, 'new-game').tap();
  for (const name of ['stats', 'settings']) {
    await page.tap(`[data-go="${name}"]`);
    await page.waitForSelector(`#app[data-screen="${name}"]`);
  }
  assert.deepEqual([...hosts], [home.host]);
  assert.deepEqual(await page.context().cookies(), []);
});
