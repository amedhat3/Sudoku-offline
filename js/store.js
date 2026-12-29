// Keeps the game, settings and results on the phone.
export const DEFAULT_SETTINGS = {
  sounds: true, vibration: true, solvedNumberAnimation: true, autoLock: false,
  timer: true, animatedScoring: true, smartHints: false, numberFirst: false,
  mistakeLimit: false, autoCheck: false, highlightDuplicates: true,
  highlightAreas: true, highlightIdentical: true, hideUsedNumbers: true,
  autoRemoveNotes: true, highlightCombos: true, bestMove: true,
};

const APP = 'offline-sudoku';
const VERSION = 1;
const PREFIX = 'sudoku.v1.';

const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
const isGrid = (x) => Array.isArray(x) && x.length === 81;

function cleanSettings(saved) {
  const settings = { ...DEFAULT_SETTINGS };
  for (const name of Object.keys(settings)) {
    if (typeof saved?.[name] === 'boolean') settings[name] = saved[name];
  }
  return settings;
}
const cleanGame = (g) => (isObject(g) && g.v === VERSION && isGrid(g.values) && isGrid(g.notes)
  && g.solution?.length === 81 && Array.isArray(g.history) ? g : null);
const cleanResults = (list) => (Array.isArray(list) ? list.filter((r) => isObject(r) && r.startedAt && r.level) : []);

const sameGame = (game) => (r) => r.id === game.id && r.startedAt === game.startedAt;
const resultOf = ({ id, level, startedAt, elapsed, score, mistakes, hintsUsed }, result, finishedAt) =>
  ({ id, level, startedAt, finishedAt, elapsed, score, mistakes, hintsUsed, result });

export function createStore(storage = localStorage) {
  const read = (name) => {
    try { return JSON.parse(storage.getItem(PREFIX + name)); } catch { return null; }
  };
  // Full or blocked storage must not stop the game. Only saving fails.
  const write = (name, value) => {
    try {
      if (value === null) storage.removeItem(PREFIX + name);
      else storage.setItem(PREFIX + name, JSON.stringify(value));
    } catch (error) { console.warn('Could not save:', error.message); }
  };

  const store = {
    loadSettings: () => cleanSettings(read('settings')),
    saveSettings: (settings) => write('settings', settings),
    loadGame: () => cleanGame(read('game')),
    saveGame: (game) => write('game', game),
    loadResults: () => cleanResults(read('results')),
    clearResults: () => write('results', []),
    isHelpClosed: () => read('helpClosed') === true,
    closeHelp: () => write('helpClosed', true),

    startResult(game) {
      const results = store.loadResults();
      if (results.some(sameGame(game))) return;
      for (const r of results) if (r.result === 'playing') r.result = 'abandoned';
      write('results', [...results, resultOf(game, 'playing', null)]);
    },

    finishResult(game, result, now = new Date()) {
      const results = store.loadResults();
      const index = results.findIndex(sameGame(game));
      if (index >= 0 && results[index].result !== 'playing') return; // already recorded
      results.splice(index < 0 ? results.length : index, 1, resultOf(game, result, now.toISOString()));
      write('results', results);
    },

    exportAll: () => JSON.stringify({
      app: APP, v: VERSION, settings: store.loadSettings(), game: store.loadGame(), results: store.loadResults(),
    }),

    // Checks a backup without using it.
    readBackup(text) {
      let data;
      try { data = JSON.parse(text); } catch { /* handled below */ }
      if (!isObject(data) || data.app !== APP) return { ok: false, error: 'This is not an Offline Sudoku backup.' };
      if (data.v > VERSION) return { ok: false, error: 'This backup comes from a newer version. Update the app first.' };
      if (!Array.isArray(data.results)) return { ok: false, error: 'This backup is damaged.' };
      return { ok: true, games: cleanResults(data.results).length, data };
    },

    importAll(text) {
      const { data, ...answer } = store.readBackup(text);
      if (!answer.ok) return answer;
      write('settings', cleanSettings(data.settings));
      write('game', cleanGame(data.game));
      write('results', cleanResults(data.results));
      return answer;
    },
  };
  return store;
}
