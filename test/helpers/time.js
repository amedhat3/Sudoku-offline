// Opens the game with a clock that the test controls: page.clock.runFor(ms) plays time,
// page.clock.fastForward(ms) is a phone that was frozen in between.
export async function openWithClock(app, t, storage, before) {
  const page = await app.open(t, 'test/blank.html', { storage });
  if (before) await page.addInitScript(before);
  await page.clock.install();
  await page.goto(new URL('../?screen=game', page.url()).href);
  await page.waitForSelector('[data-cell]');
  return page;
}

export const setHidden = (page, hidden) => page.evaluate((value) => {
  Object.defineProperty(document, 'hidden', { value, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
}, hidden);
