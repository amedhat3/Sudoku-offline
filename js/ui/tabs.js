// The tabs at the bottom of the main screens.
import { ICONS } from './icons.js';

const TABS = [['home', 'Home'], ['stats', 'Statistics'], ['settings', 'Settings']];

export const tabs = (current) => `<nav class="tabs">${TABS.map(([name, text]) => `
  <button data-go="${name}"${name === current ? ' aria-current="page"' : ''}>${ICONS[name]}<span>${text}</span></button>`).join('')}</nav>`;
