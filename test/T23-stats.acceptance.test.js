import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useApp } from './helpers/app.js';
import { result } from './helpers/results.js';

const app = useApp();
const results = [
  result('easy', 800, { score: 900, elapsed: 300 }),
  result('hard', 400, { score: 30618, elapsed: 1124 }),
  result('hard', 400, { result: 'abandoned', finishedAt: null, score: 0 }),
  result('hard', 0, { score: 20000, elapsed: 3700, mistakes: 1 }),
];
const stat = (page, name) => page.locator(`[data-stat="${name}"]`).innerText();

test('T23 A1: each level shows its games, scores, times and streaks', async (t) => {
  const page = await app.open(t, '?screen=stats', { storage: { results } });
  await page.waitForSelector('[data-stat]');
  assert.equal(await page.locator('[data-level][aria-selected="true"]').getAttribute('data-level'), 'hard', 'opens on the last level');
  const shown = {};
  for (const name of ['started', 'won', 'winRate', 'noMistakes', 'bestToday', 'bestAll', 'bestTime', 'avgTime', 'currentStreak', 'bestStreak']) shown[name] = await stat(page, name);
  assert.deepEqual(shown, {
    started: '3', won: '2', winRate: '67%', noMistakes: '1', bestToday: '20,000', bestAll: '30,618',
    bestTime: '18:44', avgTime: '40:12', currentStreak: '1', bestStreak: '1',
  });
  await app.shot(page, 'T23-A1-stats');
  await page.tap('[data-level="easy"]');
  assert.equal(await stat(page, 'bestTime'), '5:00');
});

test('T23 A2: choosing a period changes the numbers', async (t) => {
  const page = await app.open(t, '?screen=stats', { storage: { results } });
  await page.tap('[data-period="today"]');
  assert.equal(await stat(page, 'started'), '1');
  assert.equal(await stat(page, 'winRate'), '100%');
  assert.equal(await stat(page, 'bestAll'), '30,618', 'best scores always show every period');
  await page.tap('[data-period="all"]');
  assert.equal(await stat(page, 'started'), '3');
});
