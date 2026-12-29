// The game screen: joins the board, the keypad, the rules and saving.
import { erase, mistakesVisible, newGame, place, toggleNote, undo } from '../core/game.js';
import { makeRng, pickPuzzle } from '../core/shuffle.js';
import { computeStats } from '../core/stats.js';
import { PACK } from '../data/puzzles.js';
import { createBoard } from '../ui/board.js';
import { LEVELS, number } from '../ui/format.js';
import { ICONS } from '../ui/icons.js';
import { createKeypad } from '../ui/keypad.js';

const HINTS_PER_GAME = 3;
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

  const best = computeStats(store.loadResults(), { level: game.level }).bestScore.month;
  root.innerHTML = `
    <header class="bar">
      <button class="icon" data-go="home" aria-label="Back">${ICONS.back}</button>
      <strong class="score" data-testid="score"></strong>
      <button class="icon" data-go="settings" aria-label="Settings">${ICONS.gear}</button>
    </header>
    <div class="facts">
      <div><small>Best this month</small><span>${best ? number(best) : '–'}</span></div>
      <div><small>Level</small><span>${LEVELS[game.level]}</span></div>
      <div data-testid="mistakes"><small>Mistakes</small><span></span></div>
    </div>`;
  const byId = (id) => root.querySelector(`[data-testid="${id}"]`);

  const board = createBoard({ onCell(cell) { selected = cell; render(); } });
  const keypad = createKeypad({ onDigit: enterDigit, onDigitHold() {}, onAction });
  root.append(board.el, keypad.el);

  function render() {
    board.update({ game, selected, settings });
    keypad.update({ game, notesOn, hintsLeft: HINTS_PER_GAME - game.hintsUsed, lockedDigit: null, settings });
    byId('score').textContent = number(game.score);
    byId('mistakes').hidden = !mistakesVisible(settings);
    byId('mistakes').querySelector('span').textContent = settings.mistakeLimit ? `${game.mistakes} / 3` : game.mistakes;
  }

  function play(move) {
    if (move.game === game) return;
    game = move.game;
    store.saveGame(game);
    render();
  }

  function enterDigit(digit) {
    if (selected === null) return;
    play(notesOn ? toggleNote(game, selected, digit) : place(game, selected, digit, settings));
  }

  function onAction(name) {
    if (name === 'undo') play(undo(game));
    if (name === 'erase' && selected !== null) play(erase(game, selected));
    if (name === 'notes') { notesOn = !notesOn; render(); }
  }

  render();
  return undefined;
}
