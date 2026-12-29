// The game screen: joins the board, the keypad, the rules and saving.
import { erase, mistakesVisible, newGame, place, toggleNote, undo } from '../core/game.js';
import { HINTS_PER_GAME, applyHint, getHint } from '../core/hints.js';
import { makeRng, pickPuzzle } from '../core/shuffle.js';
import { computeStats } from '../core/stats.js';
import { PACK } from '../data/puzzles.js';
import { createBoard } from '../ui/board.js';
import { showEnd, showNotRight } from '../ui/end-panel.js';
import { LEVELS, clock, number } from '../ui/format.js';
import { openHintPanel } from '../ui/hint-panel.js';
import { ICONS } from '../ui/icons.js';
import { createKeypad } from '../ui/keypad.js';
import { openPanel } from '../ui/panel.js';
import { createTimer } from '../ui/timer.js';
import { showToast } from '../ui/toast.js';
import { createWakeLock } from '../ui/wake-lock.js';

const SAVE_EVERY = 5; // seconds, in case iOS closes the app without warning
// One sound for each move: the first of these events that happened, or a soft one for notes, undo and erase.
const EVENT_SOUNDS = { won: 'won', lost: 'lost', mistake: 'mistake', unitDone: 'unit', placed: 'digit' };
const RECENT = 150; // puzzles that are not picked again yet

function startGame(store, level) {
  const recent = store.loadResults().slice(-RECENT).map((r) => r.id);
  const game = newGame(pickPuzzle(PACK, level, makeRng(Math.random() * 2 ** 32), recent));
  store.startResult(game);
  store.saveGame(game);
  history.replaceState(null, '', '?screen=game'); // a reload continues instead of starting again
  return game;
}

export function mount(root, ctx, params) {
  const { store, settings } = ctx;
  let game = LEVELS[params.level] ? startGame(store, params.level) : store.loadGame();
  if (game?.status !== 'playing') {
    ctx.go('home');
    return undefined;
  }
  let selected = null;
  let notesOn = false;
  let lockedDigit = null; // set by holding a digit when "Digit first" is on
  let highlight = []; // cells marked by a hint
  let closeHint = null; // set while the Smart Hint panel is open

  const before = computeStats(store.loadResults(), { level: game.level });
  const best = before.bestScore.month;
  root.innerHTML = `
    <header class="bar">
      <button class="icon" data-go="home" aria-label="Back">${ICONS.back}</button>
      <strong class="score" data-testid="score"></strong>
      <button class="icon" data-go="settings" aria-label="Settings">${ICONS.settings}</button>
    </header>
    <div class="facts">
      <div><small>Best this month</small><span>${best ? number(best) : '–'}</span></div>
      <div><small>Level</small><span>${LEVELS[game.level]}</span></div>
      <div data-testid="mistakes"><small>Mistakes</small><span></span></div>
      <div class="time"><small>Time</small><span data-testid="time"></span></div>
      <button class="icon pause" data-testid="pause" aria-label="Pause">${ICONS.pause}</button>
    </div>`;
  const byId = (id) => root.querySelector(`[data-testid="${id}"]`);

  const board = createBoard({ onCell: tapCell });
  const keypad = createKeypad({ onDigit: tapDigit, onDigitHold: holdDigit, onAction });
  root.append(board.el, keypad.el);

  function render() {
    board.update({ game, selected, settings, highlight, focusDigit: lockedDigit });
    keypad.update({ game, notesOn, hintsLeft: HINTS_PER_GAME - game.hintsUsed, lockedDigit, settings });
    byId('score').textContent = number(game.score);
    byId('mistakes').hidden = !mistakesVisible(settings);
    byId('mistakes').querySelector('span').textContent = settings.mistakeLimit ? `${game.mistakes} / 3` : game.mistakes;
  }

  function play(move) {
    if (move.game === game) return;
    game = move.game;
    highlight = [];
    if (lockedDigit && !notesOn && cellsWith(lockedDigit).length === 9) lockedDigit = null;
    store.saveGame(game.status === 'playing' ? game : null);
    render();
    const type = Object.keys(EVENT_SOUNDS).find((name) => move.events.some((e) => e.type === name));
    ctx.fx.sound(EVENT_SOUNDS[type] ?? 'note');
    ctx.fx.haptic();
    celebrate(move.events);
    for (const event of move.events) react(event);
  }

  // Effects follow the events, which depend on repeated digits only, so they never give away the answer.
  function celebrate(events) {
    const units = events.filter((e) => e.type === 'unitDone');
    if (settings.highlightCombos) for (const { cells } of units) board.flash(cells);
    for (const e of events) {
      if (e.type === 'placed' && e.points && settings.animatedScoring) board.popPoints(e.cell, e.points);
      if (e.type === 'digitDone' && settings.solvedNumberAnimation) board.pulse(cellsWith(e.digit));
    }
    if (units.length > 1 && settings.bestMove) showToast(root, units.length > 2 ? 'Three in one move!' : 'Two in one move!');
  }
  const cellsWith = (digit) => game.values.flatMap((v, i) => (v === digit ? [i] : []));

  function react({ type }) {
    if (type === 'won' || type === 'lost') {
      timer.stop();
      wakeLock.off();
      store.finishResult(game, type);
      showEnd(root, { game, before, go: ctx.go });
    }
    if (type === 'fullButWrong') showNotRight(root);
  }

  function enterDigit(digit) {
    if (selected === null) return;
    play(notesOn ? toggleNote(game, selected, digit) : place(game, selected, digit, settings));
  }

  function tapCell(cell) {
    closeHint?.();
    selected = cell;
    highlight = [];
    render();
    if (lockedDigit && !game.values[cell]) enterDigit(lockedDigit);
  }

  function lock(digit) {
    lockedDigit = digit;
    render();
  }

  // While a digit is locked, tapping digits only moves or removes the lock.
  function tapDigit(digit) {
    if (lockedDigit) lock(digit === lockedDigit ? null : digit);
    else enterDigit(digit);
  }

  function holdDigit(digit) {
    if (settings.numberFirst) lock(digit);
    else enterDigit(digit); // a slow tap
  }

  function useHint(hint) {
    if (game.hintsUsed >= HINTS_PER_GAME) return;
    if (hint.kind === 'wrong') {
      // Pointing to the same digit again is free.
      if (!highlight.includes(hint.cell)) play(applyHint(game, hint, settings));
      showToast(root, 'This digit does not belong here');
      show(hint);
    } else {
      selected = hint.cell;
      play(applyHint(game, hint, settings));
    }
  }

  function show(hint) {
    selected = hint.cell;
    highlight = hint.highlight;
    render();
  }

  // Smart Hints explain first. The panel takes the place of the keypad, so the board stays visible.
  function explain(hint) {
    if (hint.kind === 'place') show(hint);
    keypad.el.hidden = true;
    closeHint = openHintPanel(root, {
      hint,
      onApply() { useHint(hint); },
      onClose() { closeHint = null; keypad.el.hidden = false; highlight = []; render(); },
    });
  }

  function onAction(name) {
    if (name === 'undo') play(undo(game));
    if (name === 'erase' && selected !== null) play(erase(game, selected));
    if (name === 'hint' && game.hintsUsed < HINTS_PER_GAME) {
      const hint = getHint(game, selected);
      if (settings.smartHints) explain(hint);
      else useHint(hint);
    }
    if (name === 'notes') { notesOn = !notesOn; render(); }
  }

  // Time, pause and keeping the screen on.
  const wakeLock = createWakeLock();
  const timer = createTimer(() => {
    game = { ...game, elapsed: game.elapsed + 1 };
    byId('time').textContent = clock(game.elapsed);
    if (game.elapsed % SAVE_EVERY === 0) store.saveGame(game);
  });
  let paused = false;

  function run() {
    paused = false;
    board.el.classList.remove('covered');
    timer.start();
    if (!settings.autoLock) wakeLock.on();
  }

  function halt() {
    timer.stop();
    wakeLock.off();
    store.saveGame(game);
  }

  function pause() {
    if (paused || game.status !== 'playing') return;
    paused = true;
    halt();
    board.el.classList.add('covered');
    const time = settings.timer ? `<div><small>Time</small><b>${clock(game.elapsed)}</b></div>` : '';
    openPanel(root, {
      testid: 'pause-panel', title: 'Paused',
      html: `<div class="pairs">${time}<div><small>Level</small><b>${LEVELS[game.level]}</b></div></div>`,
      buttons: [{ text: 'Resume', testid: 'resume', onTap: run }],
    });
  }

  const onHide = () => { if (document.hidden) pause(); };
  byId('pause').addEventListener('click', pause);
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', pause);

  byId('time').textContent = clock(game.elapsed);
  root.querySelector('.time').hidden = !settings.timer;
  render();
  run();

  return () => {
    if (game.status === 'playing') halt();
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', pause);
  };
}
