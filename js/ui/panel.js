// A panel over the current screen. The rest of the screen cannot be tapped while it is open.
//   openPanel(root, { testid, title, html, buttons: [{ text, testid, quiet, onTap }] }) returns close()
export function openPanel(root, { testid, title, html = '', buttons }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'panel';
  dialog.dataset.testid = testid;
  dialog.innerHTML = `<h2></h2>${html}`;
  dialog.querySelector('h2').textContent = title;
  const close = () => dialog.remove();
  for (const { text, testid: id, quiet, onTap } of buttons) {
    const button = document.createElement('button');
    button.className = quiet ? 'button quiet' : 'button';
    button.textContent = text;
    button.dataset.testid = id;
    button.addEventListener('click', () => { close(); onTap?.(); }, { once: true });
    dialog.append(button);
  }
  dialog.addEventListener('cancel', (e) => e.preventDefault()); // only the buttons close it
  root.append(dialog);
  dialog.showModal();
  return close;
}
