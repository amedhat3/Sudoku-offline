import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { byId } from './helpers/play.js';

const app = useApp();

test('T30 B1: closing the help keeps it closed next time', async (t) => {
  const page = await app.open(t);
  await byId(page, 'help-close').tap();
  assert.equal(await byId(page, 'install-help').count(), 0);
  await page.reload();
  await page.waitForSelector('#app[data-screen="home"]');
  assert.equal(await byId(page, 'install-help').count(), 0);
});
