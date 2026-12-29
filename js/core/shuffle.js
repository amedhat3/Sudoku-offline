// Makes a stored puzzle look new without changing its difficulty.
import { solve } from './solver.js';

// Repeatable random numbers (mulberry32).
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mixed(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Order of the 9 rows (or columns): bands move as a whole, rows only move inside their band.
const mixedLines = (rng) => mixed([0, 1, 2], rng).flatMap((band) => mixed([0, 1, 2], rng).map((line) => band * 3 + line));

export function shuffle(grid, rng) {
  const digits = [0, ...mixed([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)];
  const rows = mixedLines(rng);
  const columns = mixedLines(rng);
  const flip = rng() < 0.5;
  let out = '';
  for (const r of rows) {
    for (const c of columns) out += digits[grid[flip ? c * 9 + r : r * 9 + c]];
  }
  return out;
}

export function pickPuzzle(pack, level, rng, recentIds = []) {
  if (!pack[level]?.length) throw new Error(`No puzzles for level "${level}"`);
  const all = pack[level].map((_, i) => i);
  const fresh = all.filter((i) => !recentIds.includes(`${level}-${i}`));
  const choice = fresh.length ? fresh : all;
  const index = choice[Math.floor(rng() * choice.length)];
  const givens = shuffle(pack[level][index], rng);
  return { id: `${level}-${index}`, level, givens, solution: solve(givens) };
}
