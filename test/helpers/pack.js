import assert from 'node:assert/strict';
import { countSolutions } from '../../js/core/solver.js';
import { rate } from '../../js/core/rater.js';

// Checks every stored puzzle of a level.
export async function checkLevel(level, fewest = 17, most = 80) {
  const { PACK } = await import('../../js/data/puzzles.js');
  assert.ok(PACK[level].length > 0);
  for (const grid of PACK[level]) {
    assert.match(grid, /^[0-9]{81}$/);
    const givens = [...grid].filter((c) => c !== '0').length;
    assert.ok(givens >= fewest && givens <= most, `${givens} givens`);
    assert.equal(countSolutions(grid), 1, grid);
    assert.equal(rate(grid)?.level, level, grid);
  }
}
