// Turns the list of results into the numbers of the statistics screen.

// Start of a period in the phone's own time zone.
function startOf(period, now) {
  const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
  switch (period) {
    case 'today': return new Date(y, m, d);
    case 'week': return new Date(y, m, d - ((now.getDay() + 6) % 7)); // back to Monday
    case 'month': return new Date(y, m, 1);
    case 'year': return new Date(y, 0, 1);
    default: return new Date(0);
  }
}

const best = (list) => Math.max(0, ...list.map((r) => r.score));

export function computeStats(results, { level, period = 'all', now = new Date() }) {
  const ofLevel = results.filter((r) => r.level === level);
  // A game belongs to the day it was finished, or started if it is not finished.
  const within = (p) => ofLevel.filter((r) => new Date(r.finishedAt ?? r.startedAt) >= startOf(p, now));
  const isWon = (r) => r.result === 'won';

  const games = within(period).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const wins = games.filter(isWon);
  const times = wins.map((r) => r.elapsed);

  let currentStreak = 0;
  let bestStreak = 0;
  for (const r of games) {
    if (r.result === 'playing') continue;
    currentStreak = isWon(r) ? currentStreak + 1 : 0;
    bestStreak = Math.max(bestStreak, currentStreak);
  }

  return {
    started: games.length,
    won: wins.length,
    winRate: games.length ? Math.round((100 * wins.length) / games.length) : 0,
    noMistakes: wins.filter((r) => r.mistakes === 0).length,
    bestScore: Object.fromEntries(['today', 'week', 'month', 'all'].map((p) => [p, best(within(p).filter(isWon))])),
    bestTime: times.length ? Math.min(...times) : null,
    avgTime: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
    currentStreak,
    bestStreak,
  };
}
