import { SETTINGS, sampleGame } from '../fixtures.js';

// Shows the board component alone. set: { cell: digit }, notes: { cell: [digits] }.
export async function showBoard(app, t, { set = {}, notes = {}, selected = null, settings = {}, highlight = [], viewport } = {}) {
  const game = sampleGame();
  for (const [c, d] of Object.entries(set)) game.values[c] = d;
  for (const [c, list] of Object.entries(notes)) game.notes[c] = list.reduce((m, d) => m | (1 << d), 0);
  const page = await app.openBlank(t, ['css/base.css', 'css/board.css']);
  if (viewport) await page.setViewportSize(viewport);
  await page.evaluate(async (state) => {
    const { createBoard } = await import('../js/ui/board.js');
    window.taps = [];
    window.board = createBoard({ onCell: (c) => window.taps.push(c) });
    document.querySelector('#app').append(window.board.el);
    window.board.update(state);
  }, { game, selected, settings: { ...SETTINGS, ...settings }, highlight });
  return page;
}

export const cell = (page, i) => page.locator(`[data-cell="${i}"]`);
export const cellsWith = (page, word) =>
  page.$$eval(`[data-state~="${word}"][data-cell]`, (list) => list.map((e) => Number(e.dataset.cell)));
