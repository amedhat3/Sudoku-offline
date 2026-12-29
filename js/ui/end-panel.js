// What the player sees when a game ends.
import { LEVELS, clock, number } from './format.js';
import { openPanel } from './panel.js';

// before: the statistics without this game.
export function showEnd(root, { game, before, go }) {
  const won = game.status === 'won';
  const bests = [
    (before.bestTime === null || game.elapsed < before.bestTime) && 'New best time',
    game.score > before.bestScore.all && 'New best score',
  ].filter(Boolean);
  const facts = [
    ['Time', clock(game.elapsed)], ['Score', number(game.score)],
    ['Mistakes', game.mistakes], ['Hints', game.hintsUsed],
  ];
  openPanel(root, {
    testid: 'end-panel',
    title: won ? 'Solved!' : 'Game over',
    html: won ? `
      ${bests.length ? `<p class="bests">${bests.map((b) => `<span>${b}</span>`).join('')}</p>` : ''}
      <div class="pairs">${facts.map(([name, value]) => `<div><small>${name}</small><b>${value}</b></div>`).join('')}</div>`
      : '<p class="soft">Three mistakes end the game. You can switch off the limit in Settings.</p>',
    buttons: [
      { text: `Another ${LEVELS[game.level]} game`, testid: 'again', onTap: () => go('game', { level: game.level }) },
      { text: 'New game', testid: 'new-game', quiet: true, onTap: () => go('home') },
    ],
  });
}

export function showNotRight(root) {
  openPanel(root, {
    testid: 'wrong-panel',
    title: 'Not quite right',
    html: '<p class="soft">The board is full, but something does not fit yet.</p>',
    buttons: [{ text: 'Keep looking', testid: 'keep-looking' }],
  });
}
