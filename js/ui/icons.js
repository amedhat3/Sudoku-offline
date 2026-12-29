// Small line icons, drawn for this app.
const icon = (paths) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const ICONS = {
  undo: icon('<path d="M9 5 4 10l5 5"/><path d="M4 10h10a5.5 5.5 0 0 1 0 11h-3"/>'),
  erase: icon('<path d="M20 5H9l-6 7 6 7h11z"/><path d="m12 9.5 5 5m0-5-5 5"/>'),
  notes: icon('<path d="M5 19l1-4L16.5 4.500a2 2 0 0 1 3 3L9 18z"/><path d="M13 20h7"/>'),
  hint: icon('<path d="M9.500 17.500c0-2.500-3-3.500-3-7.500a5.500 5.500 0 0 1 11 0c0 4-3 5-3 7.500z"/><path d="M10 21h4"/>'),
  back: icon('<path d="m15 5-7 7 7 7"/>'),
  gear: icon('<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.600 5.600l2.200 2.200m8.400 8.400 2.200 2.200m0-12.800-2.200 2.200m-8.400 8.400-2.200 2.200"/>'),
  pause: icon('<path d="M9 6v12m6-12v12"/>'),
  play: icon('<path d="M8 5.500v13l10-6.500z"/>'),
  home: icon('<path d="M4 11.500 12 4l8 7.500V20h-5.500v-5h-5v5H4z"/>'),
  stats: icon('<path d="M5 20v-7m7 7V5m7 15v-11"/>'),
  settings: icon('<path d="M4 8h9m5 0h2M4 16h2m5 0h9"/><circle cx="15.500" cy="8" r="2.500"/><circle cx="8.500" cy="16" r="2.500"/>'),
  check: icon('<path d="m5 13 4.500 4.500L19 7.500"/>'),
};
