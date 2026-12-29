// Digits and the action bar. It only reports taps, the game screen decides what they do.
import { DIGITS } from '../core/grid.js';
import { ICONS } from './icons.js';

const HOLD_MS = 450;
const ACTIONS = { undo: 'Undo', erase: 'Erase', notes: 'Notes', hint: 'Hint' };

export function createKeypad({ onDigit, onDigitHold, onAction }) {
  const el = document.createElement('div');
  el.className = 'keypad';
  el.innerHTML = `
    <div class="actions">${Object.entries(ACTIONS).map(([name, text]) => `
      <button data-action="${name}">${ICONS[name]}<span>${text}</span><b class="badge" hidden></b></button>`).join('')}
    </div>
    <div class="digits">${DIGITS.map((d) => `<button data-digit="${d}" aria-label="${d}">${d}</button>`).join('')}</div>`;
  const digits = [...el.querySelectorAll('[data-digit]')];
  const badge = (name) => el.querySelector(`[data-action="${name}"] .badge`);

  // Holding a digit reports a hold, and swallows the click that follows it.
  let timer;
  let held = false;
  const stop = () => clearTimeout(timer);
  for (const button of digits) {
    button.addEventListener('pointerdown', () => {
      held = false;
      stop();
      timer = setTimeout(() => { held = true; onDigitHold(Number(button.dataset.digit)); }, HOLD_MS);
    });
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(type, stop);
  }
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('click', (e) => {
    const { digit, action } = e.target.closest('button')?.dataset ?? {};
    if (action) onAction(action);
    if (digit && !held) onDigit(Number(digit));
    held = false;
  });

  function update({ game, notesOn, hintsLeft, lockedDigit, settings }) {
    el.classList.toggle('notes-on', notesOn);
    for (const button of digits) {
      const d = Number(button.dataset.digit);
      const used = settings.hideUsedNumbers && !notesOn && game.values.filter((v) => v === d).length >= 9;
      button.dataset.state = [used && 'used', d === lockedDigit && 'locked'].filter(Boolean).join(' ');
      button.innerHTML = used ? ICONS.check : d;
      button.disabled = used;
      button.setAttribute('aria-label', used ? `${d}, all placed` : d);
    }
    const notes = el.querySelector('[data-action="notes"]');
    notes.dataset.state = notesOn ? 'on' : '';
    notes.setAttribute('aria-pressed', notesOn);
    badge('notes').textContent = notesOn ? 'ON' : 'OFF';
    badge('hint').textContent = hintsLeft;
    badge('notes').hidden = badge('hint').hidden = false;
    el.querySelector('[data-action="hint"]').disabled = hintsLeft === 0;
  }

  return { el, update };
}
