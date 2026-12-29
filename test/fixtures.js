// Sample data shared by tests. Shapes are defined in PLAN.md, "Contracts".
export const GIVENS = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
export const SOLUTION = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

export const SETTINGS = {
  sounds: true, vibration: true, solvedNumberAnimation: true, autoLock: false,
  timer: true, animatedScoring: true, smartHints: false, numberFirst: false,
  mistakeLimit: false, autoCheck: false, highlightDuplicates: true,
  highlightAreas: true, highlightIdentical: true, hideUsedNumbers: true,
  autoRemoveNotes: true, highlightCombos: true, bestMove: true,
};

export function sampleGame(changes = {}) {
  return {
    v: 1, id: 'sample', level: 'easy', givens: GIVENS, solution: SOLUTION,
    values: [...GIVENS].map(Number), notes: Array(81).fill(0),
    elapsed: 0, score: 0, scoredCells: [], scoredUnits: [], lastScoredAt: 0,
    mistakes: 0, hintsUsed: 0,
    startedAt: '2026-01-05T10:00:00.000Z', finishedAt: null,
    status: 'playing', history: [], ...changes,
  };
}
