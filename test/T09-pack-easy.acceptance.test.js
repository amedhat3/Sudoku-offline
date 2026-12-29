import { test } from 'node:test';
import { checkLevel } from './helpers/pack.js';

test('T09 A1: every easy and medium puzzle has one solution and the right level', async () => {
  await checkLevel('easy', 38, 45);
  await checkLevel('medium', 28, 34);
});
