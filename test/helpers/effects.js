// Records every animation that the page starts, with its name and cell.
export async function openRecorded(app, t, storage, options = {}) {
  const page = await app.open(t, 'test/blank.html', { storage, ...options });
  await page.addInitScript(() => {
    window.played = [];
    const { animate } = Element.prototype;
    Element.prototype.animate = function record(frames, how) {
      window.played.push({ id: how.id, cell: Number(this.closest('[data-cell]')?.dataset.cell ?? -1) });
      return animate.call(this, frames, how);
    };
  });
  await page.goto(new URL('../?screen=game', page.url()).href);
  await page.waitForSelector('[data-cell]');
  return page;
}

export const played = (page) => page.evaluate(() => window.played);
export const cellsOf = (list, id) => list.filter((a) => a.id === id).map((a) => a.cell).sort((a, b) => a - b);
