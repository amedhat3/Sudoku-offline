// Finds the most helpful next move.
import { place } from './game.js';
import { UNITS, UNITS_OF, candidates } from './grid.js';
import { TECHNIQUE_NAMES, applyStep, nextStep } from './rater.js';
import { digitsOf, has, sizeOf } from './rater-tools.js';

export const HINTS_PER_GAME = 3;

const isWrong = (game, i) => game.values[i] !== 0 && game.values[i] !== Number(game.solution[i]);

// The digit of a cell that has only one left, or that is the only place for a digit in a unit.
function singleAt(cands, cell) {
  if (sizeOf(cands[cell]) === 1) return { technique: 'nakedSingle', cells: [cell], digit: digitsOf(cands[cell])[0] };
  const digit = digitsOf(cands[cell]).find((d) =>
    UNITS_OF[cell].some((u) => UNITS[u].filter((c) => has(cands[c], d)).length === 1));
  return digit ? { technique: 'hiddenSingle', cells: [cell], digit } : null;
}

export function getHint(game, selected) {
  const wrong = [selected, ...game.values.keys()].find((i) => i !== null && isWrong(game, i));
  if (wrong !== undefined) {
    return { kind: 'wrong', cell: wrong, digit: game.values[wrong], technique: null, text: 'This digit does not belong here.', highlight: [wrong] };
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
  // Every puzzle in the pack can be solved by logic, so this is only a safety net.
  const cell = step ? step.cells[0] : values.indexOf(0);
  if (cell < 0) return null;
  return {
    kind: 'place', cell, digit: Number(game.solution[cell]),
    technique: hardest?.technique ?? null, text: '', highlight: [...new Set([cell, ...hardest?.cells ?? []])],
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
