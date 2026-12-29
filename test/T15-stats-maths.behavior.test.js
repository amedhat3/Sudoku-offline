process.env.TZ = 'Europe/Berlin';
const { test } = await import('node:test');
const { default: assert } = await import('node:assert/strict');
const { computeStats } = await import('../js/core/stats.js');

const now = new Date('2026-12-29T12:00:00Z'); // a Tuesday
let n = 0;
const game = (result, changes = {}) => {
  const startedAt = new Date(Date.UTC(2026, 11, 1, 0, n++)).toISOString();
  return { id: `hard-${n}`, level: 'hard', startedAt, finishedAt: startedAt, elapsed: 600, score: 100, mistakes: 0, hintsUsed: 0, result, ...changes };
};
const stats = (results, period = 'all', level = 'hard') => computeStats(results, { level, period, now });
const streaks = (...list) => { const s = stats(list.map((r) => game(r))); return [s.currentStreak, s.bestStreak]; };

test('T15 B1: a loss or an abandoned game breaks a streak, the game being played does not', () => {
  assert.deepEqual(streaks('won', 'won', 'lost', 'won'), [1, 2]);
  assert.deepEqual(streaks('won', 'won', 'abandoned'), [0, 2]);
  assert.deepEqual(streaks('won', 'won', 'playing'), [2, 2]);
  const [a, b, c] = [game('won'), game('lost'), game('won')];
  assert.equal(stats([c, a, b]).currentStreak, 1, 'order in the list does not matter');
  assert.equal(stats([b, c, a]).bestStreak, 1);
  assert.equal(stats([game('won'), game('playing')]).winRate, 50);
});

test('T15 B2: best and average time use won games only', () => {
  const s = stats([game('won', { elapsed: 1124 }), game('won', { elapsed: 1301 }), game('lost', { elapsed: 10 }), game('playing', { elapsed: 5 })]);
  assert.deepEqual([s.bestTime, s.avgTime], [1124, 1213]);
  const wins = stats([game('won', { mistakes: 2 }), game('won'), game('lost')]);
  assert.equal(wins.noMistakes, 1);
});

test('T15 B3: periods follow local time, weeks start on Monday, and the finish decides', () => {
  const won = (finishedAt, score) => game('won', { startedAt: '2025-01-01T00:00:00.000Z', finishedAt, score });
  const list = [
    won('2026-12-28T23:00:00.000Z', 1), // midnight in Berlin: today
    won('2026-12-28T22:59:00.000Z', 20), // a minute earlier: Monday, this week
    won('2026-12-27T23:00:00.000Z', 30), // Monday 00:00: this week
    won('2026-12-27T22:59:00.000Z', 400), // Sunday: last week, this month
    won('2026-11-30T22:59:00.000Z', 5000), // November
    won('2025-12-31T22:59:00.000Z', 60000), // last year
  ];
  assert.deepEqual(['today', 'week', 'month', 'year', 'all'].map((p) => stats(list, p).won), [1, 3, 4, 5, 6]);
  assert.deepEqual(stats(list, 'today').bestScore, { today: 1, week: 30, month: 400, all: 60000 });
  const open = game('playing', { startedAt: '2026-12-29T08:00:00.000Z', finishedAt: null });
  assert.equal(stats([open], 'today').started, 1);
  const newYear = computeStats([won('2026-12-30T10:00:00.000Z', 1)], { level: 'hard', period: 'week', now: new Date('2027-01-01T10:00:00Z') });
  assert.equal(newYear.won, 1, 'a week can cross the year');
});

test('T15 B4: levels are kept apart', () => {
  const list = [game('won'), game('won', { level: 'easy', score: 9 })];
  assert.equal(stats(list).won, 1);
  assert.equal(stats(list, 'all', 'easy').bestScore.all, 9);
});

test('T15 B5: no games gives zeros and empty times', () => {
  assert.deepEqual(stats([]), {
    started: 0, won: 0, winRate: 0, noMistakes: 0, bestScore: { today: 0, week: 0, month: 0, all: 0 },
    bestTime: null, avgTime: null, currentStreak: 0, bestStreak: 0,
  });
});
