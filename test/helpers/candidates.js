// Builds candidate grids for testing one technique at a time.
import { ALL_DIGITS } from '../../js/core/grid.js';

export const mask = (...digits) => digits.reduce((m, d) => m | (1 << d), 0);

// Every cell allows every digit, except for what change() does.
export function open(change) {
  const cands = Array(81).fill(ALL_DIGITS);
  change(cands);
  return cands;
}

export const removedCells = (step, digit) =>
  step.eliminations.filter(([, d]) => d === digit).map(([cell]) => cell).sort((a, b) => a - b);
