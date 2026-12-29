// The rules of a game. Moves return { game, events } and never change the game passed in.
import { PEERS, conflicts } from './grid.js';
import { placementPoints } from './scoring.js';

const HISTORY_LIMIT = 500;

export function newGame({ id, level, givens, solution }, now = new Date()) {
  return {
    v: 1, id, level, givens, solution,
    values: [...givens].map(Number), notes: Array(81).fill(0),
    elapsed: 0, score: 0, scoredCells: [], scoredUnits: [], lastScoredAt: 0,
    mistakes: 0, hintsUsed: 0,
    startedAt: now.toISOString(), finishedAt: null,
    status: 'playing', history: [],
  };
}

export const mistakesVisible = (settings) => settings.autoCheck || settings.mistakeLimit;

const canChange = (game, cell) => game.status === 'playing' && game.givens[cell] === '0';
const nothing = (game) => ({ game, events: [] });

// A copy of the game with an undo step for the cells that are about to change.
function begin(game, cells) {
  const step = {
    cells: cells.map((c) => [c, game.values[c], game.notes[c]]),
    score: game.score, lastScoredAt: game.lastScoredAt,
    scoredCells: game.scoredCells.length, scoredUnits: game.scoredUnits.length,
  };
  return {
    ...game,
    values: [...game.values], notes: [...game.notes],
    scoredCells: [...game.scoredCells], scoredUnits: [...game.scoredUnits],
    history: [...game.history, step].slice(-HISTORY_LIMIT),
  };
}

export function place(game, cell, digit, settings) {
  if (!canChange(game, cell) || game.values[cell] === digit) return nothing(game);
  const bit = 1 << digit;
  const noted = settings.autoRemoveNotes ? PEERS[cell].filter((p) => game.notes[p] & bit) : [];
  const next = begin(game, [cell, ...noted]);
  next.values[cell] = digit;
  next.notes[cell] = 0;
  for (const p of noted) next.notes[p] &= ~bit;

  // Points depend on duplicates only, so they never tell whether the digit is right.
  let points = 0;
  if (!conflicts(next.values).has(cell) && !next.scoredCells.includes(cell)) {
    points = placementPoints(next.level, next.elapsed - next.lastScoredAt);
    next.score += points;
    next.lastScoredAt = next.elapsed;
    next.scoredCells.push(cell);
  }
  const events = [{ type: 'placed', cell, digit, points }];

  if (digit !== Number(next.solution[cell])) {
    next.mistakes++;
    if (mistakesVisible(settings)) events.push({ type: 'mistake', cell });
  }
  return { game: next, events };
}

export function toggleNote(game, cell, digit) {
  if (!canChange(game, cell) || game.values[cell]) return nothing(game);
  const next = begin(game, [cell]);
  next.notes[cell] ^= 1 << digit;
  return nothing(next);
}

export function erase(game, cell) {
  if (!canChange(game, cell) || !(game.values[cell] || game.notes[cell])) return nothing(game);
  const next = begin(game, [cell]);
  next.values[cell] = 0;
  next.notes[cell] = 0;
  return nothing(next);
}
