// Small helpers shared by the solving techniques.
import { DIGITS } from './grid.js';

export const has = (mask, digit) => (mask & (1 << digit)) !== 0;
export const digitsOf = (mask) => DIGITS.filter((d) => has(mask, d));

export function sizeOf(mask) {
  let n = 0;
  for (; mask; mask &= mask - 1) n++;
  return n;
}

// All ways to choose n items from a list.
export function choose(list, n) {
  if (n === 0) return [[]];
  return list.flatMap((item, i) => choose(list.slice(i + 1), n - 1).map((rest) => [item, ...rest]));
}

// The digits of mask that can really be removed from these cells.
export const removals = (cands, cells, mask) =>
  cells.flatMap((cell) => digitsOf(cands[cell] & mask).map((digit) => [cell, digit]));

// A step that only removes candidates, or null if it removes nothing.
export const elimination = (technique, cells, eliminations) =>
  (eliminations.length ? { technique, cells, digit: null, eliminations } : null);
