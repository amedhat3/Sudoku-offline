// Opens the app like an iPhone would, for acceptance tests.
//   const app = useApp();
//   test('T01 A1: ...', async (t) => { const page = await app.open(t, '?screen=home'); ... });
import { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { startServer } from '../../tools/serve.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');

// root: serve another folder, for tests that change files.
export function useApp({ root } = {}) {
  let server, browser;
  before(async () => { server = await startServer({ root }); browser = await chromium.launch(); });
  after(async () => { await browser?.close(); await server?.close(); });

  return {
    // The test fails if the page logs an error, unless allowErrors is set.
    // storage: { settings, game, results } is on the phone before the first visit.
    async open(t, address = '', { allowErrors = false, storage = {}, ...options } = {}) {
      const { defaultBrowserType, ...iphone } = devices['iPhone 15'];
      const context = await browser.newContext({ ...iphone, ...options });
      await context.addInitScript((data) => {
        if (sessionStorage.getItem('seeded')) return; // keep what the app saved after a reload
        sessionStorage.setItem('seeded', '1');
        for (const [name, value] of Object.entries(data)) localStorage.setItem(`sudoku.v1.${name}`, JSON.stringify(value));
      }, storage);
      const page = await context.newPage();
      page.setDefaultTimeout(3000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      t.after(async () => {
        await context.close();
        if (!allowErrors) assert.deepEqual(errors, [], 'the page logged errors');
      });
      await page.goto(server.url + address);
      return page;
    },
    // Empty page for testing one component. Import it with page.evaluate(() => import('../js/ui/x.js')).
    async openBlank(t, styles = []) {
      const page = await this.open(t, 'test/blank.html');
      for (const s of styles) await page.addStyleTag({ url: `../${s}` });
      return page;
    },
    // Saved in test-output/ so the user can look at it.
    shot: (page, name) => page.screenshot({ path: `test-output/${name}.png` }),
  };
}

// Repeats a check in the page, which may be async, until it is true.
export async function until(page, check, arg) {
  const end = Date.now() + 3000;
  while (!(await page.evaluate(check, arg))) {
    if (Date.now() > end) throw new Error(`still not true after 3 seconds: ${check}`);
    await new Promise((done) => setTimeout(done, 50));
  }
}

// What the app has saved on the phone.
export const savedData = (page, name) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), `sudoku.v1.${name}`);
