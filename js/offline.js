// Installs the service worker, which keeps the app on the phone and fetches updates.
export async function setUpOffline() {
  try {
    const registration = await navigator.serviceWorker?.register('./sw.js', { updateViaCache: 'none' });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration?.update().catch(() => {}); // fails offline, which is fine
    });
  } catch (error) {
    console.warn('Offline mode is not available:', error.message);
  }
  navigator.storage?.persist?.();
}
