import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('T01 B1: changing screens cleans up the old one, then mounts the new one', async () => {
  const { createRouter } = await import('../js/router.js');
  const log = [];
  const screen = (name) => ({
    mount(root, ctx, params) {
      log.push(['mount', name, ctx.tag, params]);
      return () => log.push(['clean', name]);
    },
  });
  const screens = { home: screen('home'), game: screen('game') };
  const root = { dataset: {}, replaceChildren() {} };
  const go = createRouter({ root, ctx: { tag: 'ctx' }, load: async (name) => screens[name] });

  await go('home');
  assert.equal(root.dataset.screen, 'home');
  await go('game', { level: 'hard' });
  assert.equal(root.dataset.screen, 'game');
  assert.deepEqual(log, [
    ['mount', 'home', 'ctx', {}],
    ['clean', 'home'],
    ['mount', 'game', 'ctx', { level: 'hard' }],
  ]);
});

test('T01 B2: no address in the page starts with / or a host name', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const addresses = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(addresses.length >= 2, 'expected at least one stylesheet and one script');
  for (const a of addresses) assert.doesNotMatch(a, /^(\/|[a-z]+:)/i, a);
});

test('T01 B3: after two quick changes only the last screen is mounted', async () => {
  const { createRouter } = await import('../js/router.js');
  const mounted = [];
  const wait = { slow: 30, fast: 1 };
  const go = createRouter({
    root: { dataset: {}, replaceChildren() {} }, ctx: {},
    load: async (name) => {
      await new Promise((done) => setTimeout(done, wait[name]));
      return { mount: () => { mounted.push(name); } };
    },
  });
  await Promise.all([go('slow'), go('fast')]);
  assert.deepEqual(mounted, ['fast']);
});
