import { setUpOffline } from './offline.js';
import { createRouter } from './router.js';

const SCREENS = ['home'];

const root = document.querySelector('#app');
const ctx = { fx: { sound() {}, haptic() {} } };
const load = (name) => import(`./screens/${SCREENS.includes(name) ? name : 'soon'}.js`);
ctx.go = createRouter({ root, ctx, load });

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go]');
  if (link) ctx.go(link.dataset.go);
});

const { screen = 'home', ...params } = Object.fromEntries(new URLSearchParams(location.search));
ctx.go(screen, params);
setUpOffline();
