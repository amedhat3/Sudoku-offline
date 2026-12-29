import { SETTINGS, SOLUTION, sampleGame } from '../fixtures.js';

// Shows the keypad alone. All 5s are placed.
export async function showKeypad(app, t, { settings = {}, viewport, ...state } = {}) {
  const game = sampleGame();
  [...SOLUTION].forEach((c, i) => { if (c === '5') game.values[i] = 5; });
  const page = await app.openBlank(t, ['css/base.css', 'css/keypad.css']);
  if (viewport) await page.setViewportSize(viewport);
  await page.evaluate(async (view) => {
    const { createKeypad } = await import('../js/ui/keypad.js');
    window.log = [];
    window.pad = createKeypad({
      onDigit: (d) => window.log.push(d),
      onDigitHold: (d) => window.log.push(`hold ${d}`),
      onAction: (a) => window.log.push(a),
    });
    document.querySelector('#app').append(window.pad.el);
    window.pad.update(view);
  }, { game, notesOn: false, hintsLeft: 3, lockedDigit: null, settings: { ...SETTINGS, ...settings }, ...state });
  return page;
}

export const digit = (page, d) => page.locator(`[data-digit="${d}"]`);
export const action = (page, a) => page.locator(`[data-action="${a}"]`);
export const state = async (locator) => (await locator.getAttribute('data-state') ?? '').split(' ');
