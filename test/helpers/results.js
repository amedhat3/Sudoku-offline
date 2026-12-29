// Results for tests. Days are counted back from now.
let n = 0;
export function result(level, daysAgo, changes = {}) {
  const at = new Date(Date.now() - daysAgo * 86400_000 - 1000 * (100 - n++)).toISOString();
  return { id: `${level}-${n}`, level, startedAt: at, finishedAt: at, elapsed: 1200, score: 5000, mistakes: 0, hintsUsed: 0, result: 'won', ...changes };
}
