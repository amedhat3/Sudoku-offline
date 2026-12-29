import { computeStats } from '../core/stats.js';
import { LEVELS, clock, number } from '../ui/format.js';
import { openPanel } from '../ui/panel.js';
import { tabs } from '../ui/tabs.js';

const PERIODS = { today: 'Today', week: 'Week', month: 'Month', year: 'Year', all: 'All time' };

// A dash for "nothing yet".
const score = (n) => (n ? number(n) : '–');
const time = (seconds) => (seconds === null ? '–' : clock(seconds));

const sections = (s) => ({
  Games: [['started', 'Started', s.started], ['won', 'Won', s.won], ['winRate', 'Win rate', `${s.winRate}%`], ['noMistakes', 'Without mistakes', s.noMistakes]],
  Time: [['bestTime', 'Best', time(s.bestTime)], ['avgTime', 'Average', time(s.avgTime)]],
  'Win streak': [['currentStreak', 'Current', s.currentStreak], ['bestStreak', 'Longest', s.bestStreak]],
  'Best score': [['bestToday', 'Today', score(s.bestScore.today)], ['bestWeek', 'This week', score(s.bestScore.week)], ['bestMonth', 'This month', score(s.bestScore.month)], ['bestAll', 'All time', score(s.bestScore.all)]],
});

export function mount(root, { store }) {
  let level = store.loadResults().at(-1)?.level ?? 'easy';
  let period = 'all';
  root.innerHTML = `
    <header class="stats-head">
      <h2>Statistics</h2>
      <div class="choice" role="tablist">${Object.entries(LEVELS).map(([id, name]) => `<button role="tab" data-level="${id}">${name}</button>`).join('')}</div>
      <div class="choice small" role="tablist">${Object.entries(PERIODS).map(([id, name]) => `<button role="tab" data-period="${id}">${name}</button>`).join('')}</div>
    </header>
    <div class="stats"></div>
    ${tabs('stats')}`;
  const body = root.querySelector('.stats');

  function render() {
    for (const tab of root.querySelectorAll('[role="tab"]')) {
      tab.setAttribute('aria-selected', tab.dataset.level === level || tab.dataset.period === period);
    }
    const stats = computeStats(store.loadResults(), { level, period });
    body.innerHTML = `${Object.entries(sections(stats)).map(([title, cards]) => `
      <h3>${title}</h3>
      <div class="cards">${cards.map(([id, name, value]) => `<div class="card"><small>${name}</small><b data-stat="${id}">${value}</b></div>`).join('')}</div>`).join('')}
      <button class="button quiet" data-testid="reset">Reset statistics</button>`;
  }

  const onTap = (e) => {
    const button = e.target.closest('button');
    if (button?.dataset.level) ({ level } = button.dataset);
    else if (button?.dataset.period) ({ period } = button.dataset);
    else if (button?.dataset.testid === 'reset') { askReset(); return; } else return;
    render();
  };

  function askReset() {
    openPanel(root, {
      testid: 'confirm-panel', title: 'Reset statistics?',
      html: '<p class="soft">This deletes the results of all levels. Your settings and the game you are playing stay.</p>',
      buttons: [
        { text: 'Reset', testid: 'confirm', onTap() { store.clearResults(); render(); } },
        { text: 'Cancel', testid: 'cancel', quiet: true },
      ],
    });
  }

  root.addEventListener('click', onTap);
  render();
  return () => root.removeEventListener('click', onTap);
}
