// Keeps the screen on. Phones may refuse, and then the game just goes on.
export function createWakeLock() {
  let wanted = false;
  let lock = null;

  async function on() {
    wanted = true;
    try {
      const next = await navigator.wakeLock?.request('screen');
      if (wanted && !lock) lock = next;
      else next?.release();
    } catch { /* low battery or not supported */ }
  }

  function off() {
    wanted = false;
    lock?.release().catch(() => {});
    lock = null;
  }

  return { on, off };
}
