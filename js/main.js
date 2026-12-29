import { setUpOffline } from './offline.js';
import { createRouter } from './router.js';
import * as game from './screens/game.js';
import * as home from './screens/home.js';
import * as settingsScreen from './screens/settings.js';
import * as soon from './screens/soon.js';
import * as stats from './screens/stats.js';
import { createStore } from './store.js';
import { createFx } from './ui/fx.js';

// All screens load at start, so changing screens never waits for a file.
const SCREENS = { home, game, settings: settingsScreen, stats };

const root = document.querySelector('#app');
const store = createStore();
const settings = store.loadSettings();
const ctx = { store, settings, fx: createFx(settings) };
const load = async (name) => (Object.hasOwn(SCREENS, name) ? SCREENS[name] : soon);
ctx.go = createRouter({ root, ctx, load });

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go]');
  if (link) ctx.go(link.dataset.go, { from: root.dataset.screen });
});

const { screen = 'home', ...params } = Object.fromEntries(new URLSearchParams(location.search));
ctx.go(screen, params);
setUpOffline();
