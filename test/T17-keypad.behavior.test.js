import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { showKeypad, digit, action, state } from './helpers/keypad.js';

const app = useApp();
const used = async (page, d) => (await state(digit(page, d))).includes('used');

test('T17 B1: a digit used 9 times becomes a tick, except with notes on or the setting off', async (t) => {
  const page = await showKeypad(app, t);
  assert.ok(await used(page, 5));
  assert.doesNotMatch(await digit(page, 5).innerText(), /5/);
  assert.ok(await digit(page, 5).isDisabled());
  assert.ok(!(await used(page, 6)));
  for (const state of [{ notesOn: true }, { settings: { hideUsedNumbers: false } }]) {
    const other = await showKeypad(app, t, state);
    assert.ok(!(await used(other, 5)));
    assert.match(await digit(other, 5).innerText(), /5/);
    assert.ok(await digit(other, 5).isEnabled());
  }
});

test('T17 B2: Notes shows ON or OFF, Hint shows how many are left', async (t) => {
  const page = await showKeypad(app, t, { hintsLeft: 2 });
  assert.match(await action(page, 'notes').innerText(), /OFF/);
  assert.match(await action(page, 'hint').innerText(), /2/);
  const other = await showKeypad(app, t, { notesOn: true, hintsLeft: 0, lockedDigit: 3 });
  assert.match(await action(other, 'notes').innerText(), /ON/);
  assert.match(await action(other, 'hint').innerText(), /0/);
  assert.ok(await action(other, 'hint').isDisabled());
  assert.ok((await state(digit(other, 3))).includes('locked'));
});

test('T17 B3: every button is at least 44 px high, and the row fits a small screen', async (t) => {
  const page = await showKeypad(app, t, { viewport: { width: 320, height: 568 } });
  for (const button of await page.locator('button').all()) {
    const box = await button.boundingBox();
    assert.ok(box.height >= 44, `${box.height}px`);
    assert.ok(box.x >= 0 && box.x + box.width <= 320);
  }
});

test('T17 B4: holding a digit is a hold and not a tap, sliding away is nothing', async (t) => {
  const page = await showKeypad(app, t);
  const box = await digit(page, 4).boundingBox();
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => window.log), ['hold 4']);
  await page.mouse.down();
  await page.mouse.move(box.x + 10, box.y - 200);
  await page.waitForTimeout(600);
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => window.log), ['hold 4']);
  await digit(page, 4).tap();
  assert.deepEqual(await page.evaluate(() => window.log), ['hold 4', 4]);
});
