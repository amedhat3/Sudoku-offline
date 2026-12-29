// Plays on the real game screen.
import { SOLUTION, sampleGame } from '../fixtures.js';

export const cell = (page, i) => page.locator(`[data-cell="${i}"]`);
export const byId = (page, id) => page.locator(`[data-testid="${id}"]`);
export const act = (page, name) => page.tap(`[data-action="${name}"]`);
export async function enter(page, i, digit) {
  await cell(page, i).tap();
  await page.tap(`[data-digit="${digit}"]`);
}
export const valueAt = async (page, i) => Number(await cell(page, i).getAttribute('data-value'));

// The sample game with everything filled in except these cells.
export const almostDone = (empty, changes = {}) => sampleGame({
  values: [...SOLUTION].map((c, i) => (empty.includes(i) ? 0 : Number(c))), ...changes,
});

// Presses a digit for longer than a tap.
export async function hold(page, digit) {
  const button = page.locator(`[data-digit="${digit}"]`);
  await button.dispatchEvent('pointerdown');
  await page.waitForTimeout(550);
  await button.dispatchEvent('pointerup');
  await button.dispatchEvent('click');
}
export const lockedDigits = (page) =>
  page.$$eval('[data-digit][data-state~="locked"]', (list) => list.map((e) => e.dataset.digit).join(' '));
