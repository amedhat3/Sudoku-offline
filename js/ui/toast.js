// A short message over the board that goes away by itself and never blocks a tap.
const VISIBLE_MS = 2200;

export function showToast(root, text) {
  root.querySelector('.toast')?.remove();
  const el = document.createElement('p');
  el.className = 'toast';
  el.dataset.testid = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  root.append(el);
  setTimeout(() => el.remove(), VISIBLE_MS);
}
