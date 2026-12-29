// Saves everything in one file and reads it back.
import { openPanel } from './panel.js';

function download(file) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export async function exportBackup(store) {
  const day = new Date().toLocaleDateString('sv'); // 2025-03-09, in local time
  const file = new File([store.exportAll()], `sudoku-backup-${day}.json`, { type: 'application/json' });
  if (!navigator.canShare?.({ files: [file] })) { download(file); return; }
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name !== 'AbortError') download(file); // AbortError: the player closed the share sheet
  }
}

export function importBackup(root, store, onDone) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.hidden = true;
  root.append(input); // Safari may drop a file input that is not on the page
  input.addEventListener('change', async () => {
    input.remove();
    const text = await input.files[0].text().catch(() => '');
    const { ok, games, error } = store.readBackup(text);
    if (!ok) {
      openPanel(root, {
        testid: 'message-panel', title: 'This file does not work',
        html: `<p class="soft">${error} Nothing was changed.</p>`, buttons: [{ text: 'OK', testid: 'close' }],
      });
      return;
    }
    openPanel(root, {
      testid: 'confirm-panel', title: 'Use this backup?',
      html: `<p class="soft">It holds ${games} ${games === 1 ? 'game' : 'games'}. It replaces the statistics, settings and unfinished game on this phone.</p>`,
      buttons: [
        { text: 'Replace my data', testid: 'confirm', onTap() { store.importAll(text); onDone(); } },
        { text: 'Cancel', testid: 'cancel', quiet: true },
      ],
    });
  }, { once: true });
  input.click();
}
