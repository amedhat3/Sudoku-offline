// Explains a hint below the board. Returns close().
export function openHintPanel(root, { hint, onApply, onClose }) {
  const el = document.createElement('section');
  el.className = 'hint-panel';
  el.dataset.testid = 'hint-panel';
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `
    <h2>${hint.title}</h2>
    <p>${hint.text}</p>
    <div class="choices">
      <button class="button quiet" data-testid="cancel">Close</button>
      <button class="button" data-testid="confirm">${hint.kind === 'wrong' ? 'Show me' : 'Fill it in'}</button>
    </div>`;
  const close = () => { el.remove(); onClose(); };
  el.querySelector('[data-testid="cancel"]').addEventListener('click', close);
  el.querySelector('[data-testid="confirm"]').addEventListener('click', () => { close(); onApply(); });
  root.append(el);
  return close;
}
