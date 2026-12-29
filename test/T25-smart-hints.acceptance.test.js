import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TECHNIQUE_TEXT } from '../js/core/hints.js';
import { savedData, useApp } from './helpers/app.js';
import { act, byId } from './helpers/play.js';
import { SETTINGS, SOLUTION, sampleGame } from './fixtures.js';

const app = useApp();

test('T25 A1: Hint names the technique, explains it, marks the cells and waits', async (t) => {
  const page = await app.open(t, '?screen=game', { storage: { game: sampleGame(), settings: { ...SETTINGS, smartHints: true } } });
  await page.waitForSelector('[data-cell]');
  const before = await savedData(page, 'game');
  await act(page, 'hint');
  const panel = byId(page, 'hint-panel');
  assert.match(await panel.innerText(), /single/i);
  assert.ok((await panel.innerText()).length > 60, 'there is an explanation');
  const marked = page.locator('[data-cell][data-state~="hint"]');
  assert.ok(await marked.count() > 0);
  assert.deepEqual((await savedData(page, 'game')).values, before.values, 'nothing happens before Apply');
  await app.shot(page, 'T25-A1-smart-hint');

  const top = (await panel.boundingBox()).y;
  for (const cell of await marked.all()) {
    const box = await cell.boundingBox();
    assert.ok(box.y + box.height <= top, 'the panel does not cover the marked cells');
  }

  // Both buttons stay on the screen, also with the longest text and on a small iPhone.
  const longest = Object.values(TECHNIQUE_TEXT).map((x) => x.why).sort((a, b) => b.length - a.length)[0];
  await panel.locator('p').evaluate((p, text) => { p.textContent = text; }, longest);
  for (const size of [{ width: 393, height: 659 }, { width: 375, height: 647 }, { width: 375, height: 728 }]) {
    await page.setViewportSize(size);
    const button = await byId(page, 'confirm').boundingBox();
    assert.ok(button.y + button.height <= size.height, `the button ends at ${button.y + button.height} of ${size.height}`);
  }

  await byId(page, 'confirm').tap();
  const after = await savedData(page, 'game');
  const filled = after.values.flatMap((v, i) => (v !== before.values[i] ? [i] : []));
  assert.equal(filled.length, 1);
  assert.equal(after.values[filled[0]], Number(SOLUTION[filled[0]]));
  assert.equal(after.hintsUsed, 1);
  assert.equal(await panel.count(), 0);
  assert.equal(await marked.count(), 0);
});
