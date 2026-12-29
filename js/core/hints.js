// Finds the most helpful next move.
import { place } from './game.js';
import { UNITS, UNITS_OF, candidates } from './grid.js';
import { TECHNIQUE_NAMES, applyStep, nextStep } from './rater.js';
import { digitsOf, has, sizeOf } from './rater-tools.js';

export const HINTS_PER_GAME = 3;

// What Smart Hints say. {unit} becomes row, column or box. "Yellow" is the cell to fill.
export const TECHNIQUE_TEXT = {
  nakedSingle: { name: 'Naked single', why: 'The row, column and box of the yellow cell already hold every digit except one. That digit must go here.' },
  hiddenSingle: { name: 'Hidden single', why: 'One digit is still missing in this {unit}. The yellow cell is the only one of its cells where it fits.' },
  lockedCandidates: { name: 'Locked digits', why: 'In the marked cells, one digit is limited to a place where a box and a line cross. It can go from the rest of both, which leaves one choice for the yellow cell.' },
  nakedPair: { name: 'Naked pair', why: 'Two marked cells can only hold the same two digits. No other cell nearby can have them, which leaves one choice for the yellow cell.' },
  hiddenPair: { name: 'Hidden pair', why: 'Two digits fit only in the two marked cells of their area. Nothing else can go there, which settles the yellow cell.' },
  nakedTriple: { name: 'Naked triple', why: 'Three marked cells share the same three digits. The other cells of that area cannot have them, which settles the yellow cell.' },
  hiddenTriple: { name: 'Hidden triple', why: 'Three digits fit only in the three marked cells of their area. Those cells can hold nothing else, which settles the yellow cell.' },
  xWing: { name: 'X-Wing', why: 'In two lines, a digit fits only at the corners of the marked rectangle. It can go from the other cells of the crossing lines, which settles the yellow cell.' },
  xyWing: { name: 'XY-Wing', why: 'Three marked cells with two choices each are linked, so one digit must be in one of the outer two. A cell that sees both cannot have it, which settles the yellow cell.' },
  swordfish: { name: 'Swordfish', why: 'In three lines, a digit fits only in the marked cells, which share three crossing lines. It can go from the rest of those lines, which settles the yellow cell.' },
};
const FALLBACK = { name: 'A tricky one', why: 'This needs a long chain of steps. The yellow cell is a good place to continue.' };

// The row, column or box in which a digit has only one place left.
const unitWithOnePlace = (cands, cell, digit) =>
  UNITS_OF[cell].find((u) => UNITS[u].filter((c) => has(cands[c], digit)).length === 1);
const unitName = (u) => (u < 9 ? 'row' : u < 18 ? 'column' : 'box');

const isWrong = (game, i) => game.values[i] !== 0 && game.values[i] !== Number(game.solution[i]);

// The digit of a cell that has only one left, or that is the only place for a digit in a unit.
function singleAt(cands, cell) {
  if (sizeOf(cands[cell]) === 1) return { technique: 'nakedSingle', cells: [cell], digit: digitsOf(cands[cell])[0] };
  const digit = digitsOf(cands[cell]).find((d) => unitWithOnePlace(cands, cell, d) !== undefined);
  return digit ? { technique: 'hiddenSingle', cells: [cell], digit } : null;
}

export function getHint(game, selected) {
  const wrong = [selected, ...game.values.keys()].find((i) => i !== null && isWrong(game, i));
  if (wrong !== undefined) {
    return {
      kind: 'wrong', cell: wrong, digit: game.values[wrong], technique: null, highlight: [wrong],
      title: 'Something is wrong', text: 'A digit on the board does not belong in its cell, so the puzzle cannot be solved from here. Do you want to see which one?',
    };
  }
  const values = [...game.values];
  const cands = values.map((_, i) => candidates(values, i));
  let step = selected === null ? null : singleAt(cands, selected);
  let hardest = step;
  while (!step?.digit) {
    step = nextStep(values, cands);
    if (!step) break;
    if (!hardest || TECHNIQUE_NAMES.indexOf(step.technique) > TECHNIQUE_NAMES.indexOf(hardest.technique)) hardest = step;
    if (!step.digit) applyStep(values, cands, step);
  }
  // Every puzzle in the pack can be solved by logic, so FALLBACK is only a safety net.
  const cell = step ? step.cells[0] : values.indexOf(0);
  if (cell < 0) return null;
  const { name, why } = TECHNIQUE_TEXT[hardest?.technique] ?? FALLBACK;
  const unit = hardest?.technique === 'hiddenSingle' ? unitWithOnePlace(cands, cell, step.digit) : undefined;
  return {
    kind: 'place', cell, digit: Number(game.solution[cell]), technique: hardest?.technique ?? null,
    title: name, text: why.replace('{unit}', unitName(unit)),
    highlight: [...new Set([cell, ...hardest?.cells ?? [], ...UNITS[unit] ?? []])],
  };
}

export function applyHint(game, hint, settings) {
  if (!hint || game.status !== 'playing' || game.hintsUsed >= HINTS_PER_GAME) return { game, events: [] };
  const used = { ...game, hintsUsed: game.hintsUsed + 1 };
  if (hint.kind === 'wrong') return { game: used, events: [] };
  // The cell counts as scored since the start of the game, so no undo can make it earn points.
  used.scoredCells = [hint.cell, ...game.scoredCells];
  used.history = game.history.map((step) => ({ ...step, scoredCells: step.scoredCells + 1 }));
  return place(used, hint.cell, hint.digit, settings);
}
