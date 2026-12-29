// Backtracking search that always continues with the cell that has the fewest candidates.
import { candidates, conflicts } from './grid.js';

const countBits = (mask) => { let n = 0; for (; mask; mask &= mask - 1) n++; return n; };

// Calls found(values) for each solution until it returns true.
function search(values, found) {
  let best = -1;
  let bestMask = 0;
  let fewest = 10;
  for (let i = 0; i < 81; i++) {
    if (values[i]) continue;
    const mask = candidates(values, i);
    const n = countBits(mask);
    if (n < fewest) [best, bestMask, fewest] = [i, mask, n];
    if (n <= 1) break;
  }
  if (best < 0) return found(values);
  for (let digit = 1; digit <= 9; digit++) {
    if (!(bestMask & (1 << digit))) continue;
    values[best] = digit;
    if (search(values, found)) return true;
  }
  values[best] = 0;
  return false;
}

export function solve(grid) {
  const values = [...grid].map(Number);
  if (conflicts(values).size) return null;
  let solution = null;
  search(values, (v) => { solution = v.join(''); return true; });
  return solution;
}

export function countSolutions(grid, limit = 2) {
  const values = [...grid].map(Number);
  if (conflicts(values).size) return 0;
  let count = 0;
  search(values, () => ++count >= limit);
  return count;
}
