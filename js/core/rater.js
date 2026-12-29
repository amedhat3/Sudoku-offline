// Solves a puzzle the way a person does and reports how hard it was.
import { UNITS, DIGITS, candidates, conflicts, PEERS } from './grid.js';
import { fish, xyWing } from './rater-advanced.js';
import { choose, digitsOf, elimination, has, removals, sizeOf } from './rater-tools.js';

function nakedSingle(cands) {
  const cell = cands.findIndex((m) => sizeOf(m) === 1);
  return cell < 0 ? null : { technique: 'nakedSingle', cells: [cell], digit: digitsOf(cands[cell])[0], eliminations: [] };
}

function hiddenSingle(cands) {
  for (const unit of [...UNITS.slice(18), ...UNITS.slice(0, 18)]) { // boxes first, as people do
    for (const digit of DIGITS) {
      const cells = unit.filter((c) => has(cands[c], digit));
      if (cells.length === 1) return { technique: 'hiddenSingle', cells, digit, eliminations: [] };
    }
  }
  return null;
}

// A digit of one unit only fits where that unit crosses another one.
function lockedCandidates(cands) {
  const lines = UNITS.slice(0, 18);
  for (const box of UNITS.slice(18)) {
    for (const line of lines) {
      const shared = box.filter((c) => line.includes(c));
      if (!shared.length) continue;
      for (const [from, to] of [[box, line], [line, box]]) {
        for (const digit of DIGITS) {
          const cells = from.filter((c) => has(cands[c], digit));
          if (cells.length < 2 || !cells.every((c) => shared.includes(c))) continue;
          const step = elimination('lockedCandidates', cells,
            removals(cands, to.filter((c) => !shared.includes(c)), 1 << digit));
          if (step) return step;
        }
      }
    }
  }
  return null;
}

// n cells of a unit that share n digits: no other cell of the unit can have them.
function nakedSet(cands, n, technique) {
  for (const unit of UNITS) {
    const small = unit.filter((c) => cands[c] && sizeOf(cands[c]) <= n);
    for (const cells of choose(small, n)) {
      const mask = cells.reduce((m, c) => m | cands[c], 0);
      if (sizeOf(mask) !== n) continue;
      const step = elimination(technique, cells, removals(cands, unit.filter((c) => !cells.includes(c)), mask));
      if (step) return step;
    }
  }
  return null;
}

// n digits that only fit in n cells of a unit: those cells can have nothing else.
function hiddenSet(cands, n, technique) {
  for (const unit of UNITS) {
    const rare = DIGITS.filter((d) => {
      const places = unit.filter((c) => has(cands[c], d)).length;
      return places > 0 && places <= n;
    });
    for (const digits of choose(rare, n)) {
      const mask = digits.reduce((m, d) => m | (1 << d), 0);
      const cells = unit.filter((c) => cands[c] & mask);
      if (cells.length !== n) continue;
      const step = elimination(technique, cells, removals(cands, cells, ~mask));
      if (step) return step;
    }
  }
  return null;
}

// Easiest first. The level is the one of the hardest technique a puzzle needs.
const TECHNIQUES = [
  { name: 'nakedSingle', find: nakedSingle },
  { name: 'hiddenSingle', find: hiddenSingle },
  { name: 'lockedCandidates', level: 'hard', find: lockedCandidates },
  { name: 'nakedPair', level: 'hard', find: (c) => nakedSet(c, 2, 'nakedPair') },
  { name: 'hiddenPair', level: 'hard', find: (c) => hiddenSet(c, 2, 'hiddenPair') },
  { name: 'nakedTriple', level: 'expert', find: (c) => nakedSet(c, 3, 'nakedTriple') },
  { name: 'hiddenTriple', level: 'expert', find: (c) => hiddenSet(c, 3, 'hiddenTriple') },
  { name: 'xWing', level: 'expert', find: (c) => fish(c, 2, 'xWing') },
  { name: 'xyWing', level: 'master', find: xyWing },
  { name: 'swordfish', level: 'master', find: (c) => fish(c, 3, 'swordfish') },
];
export const TECHNIQUE_NAMES = TECHNIQUES.map((t) => t.name);

export function nextStep(values, cands) {
  if (cands.some((mask, i) => !mask && !values[i])) return null; // a wrong digit is on the board
  for (const { find } of TECHNIQUES) {
    const step = find(cands);
    if (step) return step;
  }
  return null;
}

// Carries out a step on values and candidates.
export function applyStep(values, cands, { cells, digit, eliminations }) {
  if (digit) {
    values[cells[0]] = digit;
    cands[cells[0]] = 0;
    for (const p of PEERS[cells[0]]) cands[p] &= ~(1 << digit);
  }
  for (const [cell, d] of eliminations) cands[cell] &= ~(1 << d);
}

export function rate(grid) {
  const values = [...grid].map(Number);
  const givens = values.filter(Boolean).length;
  if (conflicts(values).size) return null;
  const cands = values.map((_, i) => candidates(values, i));
  let hardest = 0;
  while (values.includes(0)) {
    const step = nextStep(values, cands);
    if (!step) return null;
    hardest = Math.max(hardest, TECHNIQUE_NAMES.indexOf(step.technique));
    applyStep(values, cands, step);
  }
  const { name, level } = TECHNIQUES[hardest];
  return { level: level ?? (givens >= 38 ? 'easy' : 'medium'), hardest: name };
}
