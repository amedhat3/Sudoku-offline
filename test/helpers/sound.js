// Records what the app plays. heard() returns the tones since the last call.
export async function openWithEars(app, t, storage, before = () => {}) {
  const page = await app.open(t, 'test/blank.html', { storage });
  await page.addInitScript(() => {
    window.ears = { contexts: 0, tones: [], taps: 0 };
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor(...args) { super(...args); window.ears.contexts++; }
    };
    const { start } = OscillatorNode.prototype;
    OscillatorNode.prototype.start = function record(...args) {
      window.ears.tones.push(Math.round(this.frequency.value));
      return start.apply(this, args);
    };
    Object.defineProperty(navigator, 'vibrate', { value: () => { window.ears.taps++; return true; }, configurable: true });
  });
  await page.addInitScript(before);
  await page.goto(new URL('../?screen=game', page.url()).href);
  await page.waitForSelector('[data-cell]');
  return page;
}

export const heard = (page) => page.evaluate(() => window.ears.tones.splice(0).join(' '));
export const ears = (page) => page.evaluate(() => ({ ...window.ears, tones: window.ears.tones.length }));
