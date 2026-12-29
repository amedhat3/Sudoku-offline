import { test } from 'node:test';
import { checkLevel } from './helpers/pack.js';

test('T10 A1: every hard, expert and master puzzle has one solution, the right level and needs no guessing', async () => {
  await Promise.all(['hard', 'expert', 'master'].map((level) => checkLevel(level)));
});
