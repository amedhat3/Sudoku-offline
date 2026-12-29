import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { SETTINGS } from './fixtures.js';

const app = useApp();

test('T22 B1: every setting has a switch, a description and the right default', async (t) => {
  const page = await app.open(t, '?screen=settings');
  await page.waitForSelector('[data-setting]');
  const shown = await page.$$eval('[data-setting]', (list) => list.map((e) => ({
    name: e.dataset.setting, on: e.checked, text: e.closest('label').innerText.split('\n').filter(Boolean),
  })));
  assert.deepEqual(Object.fromEntries(shown.map((s) => [s.name, s.on])), SETTINGS);
  for (const s of shown) {
    assert.equal(s.text.length, 2, `${s.name} needs a title and a description`);
    assert.ok(s.text[1].length > 15, s.name);
  }
  assert.equal(await page.locator('nav.tabs').count(), 1, 'opened from the tabs, it keeps the tabs');
});
