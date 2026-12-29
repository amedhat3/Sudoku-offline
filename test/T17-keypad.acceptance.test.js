import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { showKeypad, digit, action, state } from './helpers/keypad.js';

const app = useApp();

test('T17 A1: digits and actions report what was tapped', async (t) => {
  const page = await showKeypad(app, t);
  await digit(page, 1).tap();
  await digit(page, 9).tap();
  for (const a of ['undo', 'erase', 'notes', 'hint']) await action(page, a).tap();
  assert.deepEqual(await page.evaluate(() => window.log), [1, 9, 'undo', 'erase', 'notes', 'hint']);
  await app.shot(page, 'T17-A1-notes-off');

  const notes = await showKeypad(app, t, { notesOn: true });
  assert.ok((await state(action(notes, 'notes'))).includes('on'));
  await app.shot(notes, 'T17-A1-notes-on');
});
