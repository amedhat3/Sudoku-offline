// Installs the service worker and switches to a new version at start-up.
export async function setUpOffline() {
  const workers = navigator.serviceWorker;
  if (!workers) return;
  try {
    const registration = await workers.register('./sw.js', { updateViaCache: 'none' });
    if (registration.waiting && workers.controller) {
      workers.addEventListener('controllerchange', () => location.reload(), { once: true });
      registration.waiting.postMessage('use-new-version');
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration.update().catch(() => {}); // fails offline, which is fine
    });
  } catch (error) {
    console.warn('Offline mode is not available:', error.message);
  }
  navigator.storage?.persist?.();
}
