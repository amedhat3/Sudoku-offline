// The 9x9 board. It only shows a game, it never changes one.
import { DIGITS, PEERS, conflicts } from '../core/grid.js';
import { mistakesVisible } from '../core/game.js';
import { canMove, play } from './motion.js';

const has = (mask, digit) => (mask & (1 << digit)) !== 0;

// Which marks each cell gets. See "Test hooks" in PLAN.md.
// focusDigit: the digit to mark instead of the one in the selected cell.
function cellStates({ game, selected, settings, highlight = [], focusDigit }) {
  const states = Array.from({ length: 81 }, () => []);
  const { values, givens, solution } = game;
  const digit = focusDigit || (values[selected] ?? 0);
  values.forEach((v, i) => {
    if (givens[i] !== '0') states[i].push('given');
    if (digit && v === digit && i !== selected && settings.highlightIdentical) states[i].push('same');
    if (v && givens[i] === '0' && mistakesVisible(settings) && v !== Number(solution[i])) states[i].push('mistake');
  });
  if (selected !== null) {
    states[selected].push('selected');
    if (settings.highlightAreas) for (const p of PEERS[selected]) states[p].push('area');
  }
  if (settings.highlightDuplicates) for (const i of conflicts(values)) states[i].push('duplicate');
  for (const i of highlight) states[i].push('hint');
  return states;
}

function label(i, value, notes, state) {
  const place = `Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}`;
  const extra = ['given', 'duplicate', 'mistake'].filter((s) => state.includes(s)).map((s) => `, ${s}`).join('');
  return `${place}, ${value || `empty${notes ? `, notes ${notes}` : ''}`}${extra}`;
}

export function createBoard({ onCell }) {
  const el = document.createElement('div');
  el.className = 'board';
  const cells = Array.from({ length: 81 }, (_, i) => {
    const button = document.createElement('button');
    button.className = 'cell';
    button.dataset.cell = i;
    button.dataset.value = ''; // filled by the first update
    el.append(button);
    return button;
  });
  el.addEventListener('click', (e) => {
    const button = e.target.closest('[data-cell]');
    if (button) onCell(Number(button.dataset.cell));
  });

  function update(view) {
    const { game, selected, settings, focusDigit } = view;
    const digit = settings.highlightIdentical ? focusDigit || (game.values[selected] ?? 0) : 0;
    const states = cellStates(view);
    cells.forEach((button, i) => {
      const value = game.values[i];
      const notes = DIGITS.filter((d) => has(game.notes[i], d)).join(' ');
      if (button.dataset.value !== String(value) || button.dataset.notes !== notes) {
        button.innerHTML = value ? `<span class="digit">${value}</span>`
          : notes && `<span class="notes">${DIGITS.map((d) => `<i>${has(game.notes[i], d) ? d : ''}</i>`).join('')}</span>`;
      }
      button.dataset.value = value;
      button.dataset.notes = notes;
      button.dataset.state = states[i].join(' ');
      button.setAttribute('aria-label', label(i, value, notes, states[i]));
      button.querySelectorAll('i').forEach((note, k) => note.classList.toggle('bold', k + 1 === digit));
    });
  }

  // A wave of colour over a finished row, column or box.
  function flash(list) {
    list.forEach((c, k) => play(cells[c], 'wave', [{ backgroundColor: '#6fc3b3' }, {}], { duration: 500, delay: k * 35 }));
  }

  // All digits of a finished number grow for a moment.
  function pulse(list) {
    for (const c of list) play(cells[c].querySelector('.digit'), 'pulse', [{ scale: 1 }, { scale: 1.4 }, { scale: 1 }], { duration: 450 });
  }

  // Points that float up from a cell. Outside the board, because the board cuts off its edges.
  function popPoints(cell, n) {
    if (!canMove()) return;
    const box = cells[cell].getBoundingClientRect();
    const points = document.createElement('span');
    points.className = 'points';
    points.textContent = `+${n}`;
    points.setAttribute('aria-hidden', 'true');
    points.style.left = `${box.left + box.width / 2}px`;
    points.style.top = `${box.top}px`;
    el.parentElement.append(points);
    play(points, 'points', [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 900 })
      .finished.catch(() => {}).then(() => points.remove());
  }

  return { el, update, flash, pulse, popPoints };
}
