// Tells iPhone users how to put the app on the Home Screen.
const isIPhone = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // an iPad says it is a Mac
const isInstalled = () => navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

export const needsInstallHelp = (store) => isIPhone() && !isInstalled() && !store.isHelpClosed();

export const installHelp = `
  <section class="card install" data-testid="install-help">
    <h2>Put it on your iPhone</h2>
    <ol>
      <li>Tap <b>Share</b>. On newer iPhones it is behind the <b>•••</b> button.</li>
      <li>Choose <b>Add to Home Screen</b>.</li>
      <li>Open the new icon once while you are <b>online</b>.</li>
    </ol>
    <p class="soft">Do this before you play, because games from this page stay here. No Share button? Open the link in Safari.</p>
    <button class="button quiet" data-testid="help-close">Got it</button>
  </section>`;

// Calls back when the service worker has saved every file. It saves all of them or none.
export function whenOfflineReady(callback) {
  navigator.serviceWorker?.ready.then(callback);
}
