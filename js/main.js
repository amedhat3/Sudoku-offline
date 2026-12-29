import { setUpOffline } from './offline.js';
import { createRouter } from './router.js';
import { createStore } from './store.js';

const SCREENS = ['home', 'game'];

const root = document.querySelector('#app');
const store = createStore();
const ctx = { store, settings: store.loadSettings(), fx: { sound() {}, haptic() {} } };
const load = (name) => import(`./screens/${SCREENS.includes(name) ? name : 'soon'}.js`);
ctx.go = createRouter({ root, ctx, load });

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go]');
  if (link) ctx.go(link.dataset.go, { from: root.dataset.screen });
});

const { screen = 'home', ...params } = Object.fromEntries(new URLSearchParams(location.search));
ctx.go(screen, params);
setUpOffline();
