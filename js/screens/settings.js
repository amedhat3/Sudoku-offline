import { exportBackup, importBackup } from '../ui/backup.js';
import { ICONS } from '../ui/icons.js';
import { tabs } from '../ui/tabs.js';

const GROUPS = {
  Playing: {
    autoRemoveNotes: ['Tidy up notes', 'Placing a digit removes that note from its row, column and box.'],
    hideUsedNumbers: ['Hide finished digits', 'A digit that is on the board nine times becomes a tick.'],
    numberFirst: ['Digit first', 'Hold a digit to lock it, then tap every cell that should get it.'],
    smartHints: ['Explain hints', 'Hints show the technique and the reason before they fill a cell.'],
    autoCheck: ['Check for mistakes', 'Marks digits that do not belong in their cell.'],
    mistakeLimit: ['Mistake limit', 'Shows your mistakes and ends the game at the third one.'],
  },
  Highlights: {
    highlightAreas: ['Row, column and box', 'Shades the area around the selected cell.'],
    highlightIdentical: ['Same digits', 'Marks every digit equal to the selected one.'],
    highlightDuplicates: ['Clashing digits', 'Marks digits that repeat in a row, column or box.'],
  },
  Effects: {
    sounds: ['Sounds', 'Short sounds for moves, finished areas and wins.'],
    vibration: ['Vibration', 'A light tap for each move, if your iPhone allows it.'],
    animatedScoring: ['Floating points', 'Shows the points of each move above its cell.'],
    highlightCombos: ['Finished areas', 'A wave runs over a completed row, column or box.'],
    solvedNumberAnimation: ['Finished digits', 'All nine cells pulse when a digit is complete.'],
    bestMove: ['Praise', 'A short message when one move completes several areas.'],
  },
  Screen: {
    timer: ['Show the time', 'The time still counts for your statistics when it is hidden.'],
    autoLock: ['Let the screen turn off', 'Saves battery. When off, the screen stays on while you play.'],
  },
};

const row = (settings) => ([name, [title, text]]) => `
  <label class="setting">
    <span><b>${title}</b><small>${text}</small></span>
    <input type="checkbox" role="switch" data-setting="${name}"${settings[name] ? ' checked' : ''}>
  </label>`;

export function mount(root, { store, settings, go }, { from }) {
  const inGame = from === 'game';
  root.innerHTML = `
    <header class="bar">
      ${inGame ? `<button class="icon" data-go="game" aria-label="Back to the game">${ICONS.back}</button>` : '<i></i>'}
      <h2>Settings</h2>
    </header>
    <div class="settings">${Object.entries(GROUPS).map(([title, group]) => `
      <h3>${title}</h3><section class="card">${Object.entries(group).map(row(settings)).join('')}</section>`).join('')}
      <h3>Backup</h3>
      <section class="card backup">
        <p class="soft">Your games are only on this phone. Save a copy in Files or send it to a new phone.</p>
        <div class="choices">
          <button class="button quiet" data-testid="import">Import</button>
          <button class="button quiet" data-testid="export">Export</button>
        </div>
      </section>
    </div>
    ${inGame ? '' : tabs('settings')}`;

  root.querySelector('[data-testid="export"]').addEventListener('click', () => exportBackup(store));
  root.querySelector('[data-testid="import"]').addEventListener('click', () => importBackup(root, store, () => {
    Object.assign(settings, store.loadSettings());
    go('settings', { from });
  }));

  root.addEventListener('change', save);
  function save({ target }) {
    if (!target.dataset.setting) return;
    settings[target.dataset.setting] = target.checked; // shared with the game screen
    store.saveSettings(settings);
  }
  return () => root.removeEventListener('change', save);
}
