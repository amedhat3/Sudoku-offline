import { LEVELS, clock } from '../ui/format.js';
import { installHelp, needsInstallHelp, whenOfflineReady } from '../ui/install-help.js';
import { openPanel } from '../ui/panel.js';
import { tabs } from '../ui/tabs.js';

export function mount(root, { store, go }) {
  const saved = store.loadGame();
  const game = saved?.status === 'playing' ? saved : null;

  root.innerHTML = `
    <div class="home">
      <img src="icons/icon-192.png" alt="" width="84" height="84">
      <h1>Offline Sudoku</h1>
      <p class="soft tagline">No ads, no tracking, no cookies. Just fun! 🎉</p>
      <p class="ready" data-testid="offline-ready" hidden>Ready for offline use</p>
      ${needsInstallHelp(store) ? installHelp : ''}
      ${game ? `<button class="button continue" data-action="continue">Continue<small>${LEVELS[game.level]} · ${clock(game.elapsed)}</small></button>` : ''}
      <h2>New game</h2>
      <div class="levels">${Object.entries(LEVELS).map(([level, name]) => `<button data-level="${level}">${name}</button>`).join('')}</div>
    </div>
    ${tabs('home')}`;

  whenOfflineReady(() => { root.querySelector('[data-testid="offline-ready"]')?.removeAttribute('hidden'); });
  root.querySelector('[data-testid="help-close"]')?.addEventListener('click', () => {
    store.closeHelp();
    root.querySelector('[data-testid="install-help"]').remove();
  });

  root.querySelector('.home').addEventListener('click', (e) => {
    const { action, level } = e.target.closest('button')?.dataset ?? {};
    if (action === 'continue') go('game');
    if (!level) return;
    if (!game) { go('game', { level }); return; }
    openPanel(root, {
      testid: 'confirm-panel', title: 'Start a new game?',
      html: `<p class="soft">Your ${LEVELS[game.level]} game at ${clock(game.elapsed)} is not finished. Starting a new one gives it up and ends your win streak.</p>`,
      buttons: [
        { text: 'Start new game', testid: 'confirm', onTap: () => go('game', { level }) },
        { text: 'Keep my game', testid: 'cancel', quiet: true },
      ],
    });
  });
}
