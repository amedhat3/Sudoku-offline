import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStats } from '../js/core/stats.js';

// The numbers from the user's own screenshots: 11 wins, one unfinished game, 2 wins.
test('T15 A1: 14 started and 13 won is 93%, with streaks of 11 and 2', () => {
  const results = Array.from({ length: 14 }, (_, i) => {
    const day = `2026-12-${String(i + 1).padStart(2, '0')}`;
    const won = i !== 11;
    return {
      id: `hard-${i}`, level: 'hard', startedAt: `${day}T10:00:00.000Z`, finishedAt: won ? `${day}T10:40:00.000Z` : null,
      elapsed: 1200 + i, score: 1000 + i, mistakes: 0, hintsUsed: 0, result: won ? 'won' : 'abandoned',
    };
  });
  const s = computeStats(results, { level: 'hard', period: 'all', now: new Date('2026-12-29T12:00:00Z') });
  assert.deepEqual([s.started, s.won, s.winRate, s.noMistakes], [14, 13, 93, 13]);
  assert.deepEqual([s.currentStreak, s.bestStreak], [2, 11]);
});
