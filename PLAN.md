# Offline Sudoku: build plan

A single-player Sudoku web app (PWA). It is added to the iPhone Home Screen, works in airplane mode, costs nothing to host, and is shared by link.

## How to work through this plan

To build, start a session and say: **"Do the next task in PLAN.md"**. Use one new session per task, because a short session uses fewer tokens.

1. Take the first unticked task whose "Needs" are all ticked.
2. Read only **Decisions**, **Contracts** and that one task. Open other files only if the task names them.
3. Build it, then run its "Done when" checks.
4. Tick the box and commit everything as **one commit** named `T05: solver`. Push.
5. Stop. Report the result in a few lines.

**If a session dies in the middle:** the task is still unticked, so start it again. Finished tasks are never touched. If half-written files for that task exist, keep them only if they pass its checks, otherwise overwrite them.

**Size limit:** about 150 new lines and 3 files per task. If a task grows past that, split it in this file (T18a, T18b), commit the first half and stop.

## Status

📱 = needs a check on a real iPhone.

| Done | Task | Needs |
|---|---|---|
| | **Stage 1: online and offline-capable** | |
| [ ] | T01 App shell | none |
| [ ] | T02 Publish to GitHub Pages 📱 | T01 |
| [ ] | T03 Offline support 📱 | T02 |
| | **Stage 2: game logic, no screens** | |
| [ ] | T04 Grid helpers | T01 |
| [ ] | T05 Solver | T04 |
| [ ] | T06 Shuffle and pick a puzzle | T05 |
| [ ] | T07 Difficulty rater, basic | T04 |
| [ ] | T08 Difficulty rater, advanced | T07 |
| [ ] | T09 Puzzle pack: Easy, Medium | T05, T07 |
| [ ] | T10 Puzzle pack: Hard, Expert, Master | T08, T09 |
| [ ] | T11 Scoring | T01 |
| [ ] | T12 Moves: place, erase, notes | T04, T11 |
| [ ] | T13 Undo, completed units, win and loss | T12 |
| [ ] | T14 Saving | T01 |
| [ ] | T15 Statistics maths | T01 |
| | **Stage 3: playable game** | |
| [ ] | T16 Board | T04 |
| [ ] | T17 Keypad and action bar | T01 |
| [ ] | T18 Game screen | T06, T09, T13, T14, T16, T17 |
| [ ] | T19 Timer and pause | T18 |
| [ ] | T20 Home screen | T14 |
| [ ] | T21 End of game | T18 |
| | **Stage 4: everything else** | |
| [ ] | T22 Settings screen | T14 |
| [ ] | T23 Statistics screen | T14, T15 |
| [ ] | T24 Hints | T08, T18 |
| [ ] | T25 Smart Hints | T24 |
| [ ] | T26 Animations | T18 |
| [ ] | T27 Sounds and vibration | T18 |
| [ ] | T28 Number-first input | T18 |
| [ ] | T29 Backup and restore | T22 |
| [ ] | T30 Install help | T03 |
| [ ] | T31 Final iPhone check 📱 | all |

The game is playable after T21.

## Decisions

- **Plain HTML, CSS and JavaScript modules.** No framework, no build step, no runtime packages. GitHub Pages serves the repo root of `main` as it is.
- **Relative paths only** (`./js/main.js`), because the site lives in a subfolder of `github.io`.
- **Puzzles ship as a pack made in advance**, about 200 per level. The phone shuffles each one (swap digits, rows, columns, rotate), which gives billions of variants with the same difficulty. This makes a new game instant and guarantees its level.
- **Every puzzle has one solution and never needs guessing.** Levels are set by the hardest technique needed:

  | Level | Needs | Givens |
  |---|---|---|
  | easy | singles | 38 to 45 |
  | medium | singles | 28 to 34 |
  | hard | locked candidates, pairs | any |
  | expert | triples, X-Wing | any |
  | master | XY-Wing, Swordfish | any |

- **Never leak the answer.** Auto-Check is off by default, so points, animations and sounds must not reveal whether a digit is right. They react to "no duplicates", never to "matches the solution". Mistakes are always counted for statistics but shown only when `autoCheck` or `mistakeLimit` is on.
- **Saving uses localStorage**, written after every move, because iOS can close the app without warning. All keys start with `sudoku.v1.` since other sites on the same `github.io` address share the storage.
- **Three hints per game** (`HINTS_PER_GAME = 3`).
- **An abandoned game breaks the win streak.** A game is abandoned when a new one replaces it.
- **Original look.** Own name, icon, colours and wording. Do not copy artwork or text from other Sudoku apps.
- **Left out:** accounts, servers, ads, and "how many people solved this" messages.

## Contracts

Fixed names and shapes, so tasks can be built separately. Change one only by editing this section in the same commit.

```
index.html  manifest.webmanifest  sw.js  sw-files.js (generated)
css/base.css  css/<screen or component>.css
js/main.js            start-up and screen switching
js/core/*.js          pure logic, no DOM, tested with node
js/store.js           saving
js/data/puzzles.js    generated puzzle pack
js/ui/*.js            components
js/screens/*.js       home, game, stats, settings
test/*.test.js        npm test runs node --test
test/fixtures.js      shared sample puzzle and game
tools/*.mjs           developer scripts
```

**Basics.** A cell is an index 0 to 80 (`row * 9 + col`). A grid is an 81-character string with `0` for empty. Notes are a bitmask: digit `d` is `1 << d`. Levels are `easy medium hard expert master`.

**Puzzle:** `{ id, level, givens, solution }`

**Game** (plain JSON):

```js
{ v: 1, id, level, givens, solution,
  values: [81 numbers, 0 = empty],  notes: [81 bitmasks],
  elapsed: 0,          // whole seconds
  score: 0, scoredCells: [], scoredUnits: [], lastScoredAt: 0,
  mistakes: 0, hintsUsed: 0,
  startedAt: ISO string, finishedAt: null,
  status: 'playing' | 'won' | 'lost',
  history: [] }
```

**Settings and defaults:**

```js
{ sounds: true, vibration: true, solvedNumberAnimation: true, autoLock: false,
  timer: true, animatedScoring: true, smartHints: false, numberFirst: false,
  mistakeLimit: false, autoCheck: false, highlightDuplicates: true,
  highlightAreas: true, highlightIdentical: true, hideUsedNumbers: true,
  autoRemoveNotes: true, highlightCombos: true, bestMove: true }
```

**Result** (one per game started): `{ id, level, startedAt, finishedAt, elapsed, score, mistakes, hintsUsed, result }` where `result` is `playing | won | lost | abandoned`.

**Core functions:**

```js
// core/grid.js
UNITS                         // 27 arrays of 9 cells: rows, columns, boxes
PEERS                         // 81 arrays of 20 cells
candidates(values, i)         // bitmask of allowed digits
conflicts(values)             // Set of cells that duplicate a peer
// core/solver.js
solve(grid)                   // solution string or null
countSolutions(grid, limit = 2)
// core/shuffle.js
makeRng(seed)                 // () => number in [0, 1)
shuffle(grid, rng)
pickPuzzle(pack, level, rng)  // Puzzle
// core/rater.js
nextStep(values, cands)       // { technique, cells, digit|null, eliminations: [[cell, digit]] } or null
rate(grid)                    // { level, hardest } or null if logic is not enough
// core/scoring.js
placementPoints(level, gapSeconds)   unitPoints(level)   winBonus(game)
// core/game.js: each move returns { game, events } and never changes its input
newGame(puzzle, now)
place(game, cell, digit, settings)   toggleNote(game, cell, digit)
erase(game, cell)                    undo(game)
// core/hints.js
getHint(game, selected)       // { kind: 'place' | 'wrong', cell, digit, technique, text, highlight: [cells] }
applyHint(game, hint, settings)      // { game, events }
// core/stats.js
computeStats(results, { level, period, now })
```

**Events:** `{type:'placed', cell, digit, points}`, `{type:'mistake', cell}` (only when mistakes are visible), `{type:'unitDone', cells}`, `{type:'digitDone', digit}`, `{type:'fullButWrong'}`, `{type:'won'}`, `{type:'lost'}`.

**Store:** `createStore(storage = localStorage)` returns `loadSettings, saveSettings, loadGame, saveGame(game | null), loadResults, startResult(game), finishResult(game, result), exportAll(), importAll(text)`.

**Screens:** each exports `mount(root, ctx, params)` and returns a clean-up function. `ctx = { store, settings, go(screen, params), fx }`, where `fx.sound(name)` and `fx.haptic()` do nothing until T27.

**Components:**

```js
createBoard({ onCell })       // { el, update({ game, selected, settings, highlight }), flash(cells), popPoints(cell, n) }
createKeypad({ onDigit, onDigitHold, onAction })
                              // { el, update({ game, notesOn, hintsLeft, lockedDigit, settings }) }
                              // actions: 'undo' 'erase' 'notes' 'hint'
```

**Sample puzzle for `test/fixtures.js`:**

```
givens   530070000600195000098000060800060003400803001700020006060000280000419005000080079
solution 534678912672195348198342567859761423426853791713924856961537284287419635345286179
```

## Tasks

### Stage 1: online and offline-capable

**T01 App shell**
- Files: `index.html`, `css/base.css`, `js/main.js`, `package.json`, `test/fixtures.js`, `tools/shot.mjs`, `.nojekyll`
- Do: page with colour and spacing variables, iPhone safe areas, no double-tap zoom, no text selection. `main.js` switches screens and shows a "coming soon" placeholder for any screen module that does not exist yet. `?screen=game` opens a screen directly and `&fixture=1` loads the sample game. `npm start` serves the folder. `npm run shot -- game` saves an iPhone-size screenshot and fails on console errors.
- Done when: `npm test` passes (fixture has 81 characters and matches its solution) and `npm run shot -- home` works.

**T02 Publish to GitHub Pages** 📱
- Files: `README.md`
- Do: check that no personal email address is left in the commit history, make the repo public, turn on Pages from `main`, root folder. README gets the link and the steps: open in Safari, Share, Add to Home Screen.
- Done when: the link opens on the iPhone.

**T03 Offline support** 📱
- Files: `manifest.webmanifest`, `sw.js`, `tools/precache.mjs` (writes `sw-files.js`), icons
- Do: `npm run precache` lists every app file plus a hash of their contents. The service worker saves all of them on install and answers from the cache first. A new hash means a new cache and the old one is removed. Register with `updateViaCache: 'none'`. Call `navigator.storage.persist()`. From now on **every task runs `npm run precache` before its commit**.
- Done when: a test fails if `sw-files.js` is out of date, the page reloads with the network off in Chromium, and the app opens from the iPhone Home Screen in airplane mode.

### Stage 2: game logic, no screens

**T04 Grid helpers**
- Files: `js/core/grid.js`, `test/grid.test.js`
- Done when: tests cover 27 units, 20 peers per cell, candidates and conflicts.

**T05 Solver**
- Files: `js/core/solver.js`, `test/solver.test.js`
- Do: backtracking that always picks the cell with the fewest candidates.
- Done when: it solves the sample, returns null for a contradiction, and counts 2 for a grid with several solutions.

**T06 Shuffle and pick a puzzle**
- Files: `js/core/shuffle.js`, `test/shuffle.test.js`
- Do: `pickPuzzle` takes the pack as a parameter and solves the shuffled grid to fill in `solution`.
- Done when: 100 shuffles of the sample keep the number of givens and exactly one solution, and the same seed gives the same puzzle.

**T07 Difficulty rater, basic**
- Files: `js/core/rater.js`, `test/rater.test.js`
- Do: naked and hidden singles, locked candidates, naked and hidden pairs, tried from easiest to hardest.
- Done when: the sample is solved by logic, and each technique has a test.

**T08 Difficulty rater, advanced**
- Files: `js/core/rater-advanced.js`, a small hook in `rater.js`, `test/rater-advanced.test.js`
- Do: naked and hidden triples, X-Wing, XY-Wing, Swordfish.
- Done when: each technique has a test, and no elimination ever removes a digit of the solution.

**T09 Puzzle pack: Easy, Medium**
- Files: `tools/build-puzzles.mjs`, `js/data/puzzles.js`, `test/puzzles.test.js`
- Do: `node tools/build-puzzles.mjs medium 200` creates puzzles for one level and saves after each one it finds, so it can be stopped and continued. The data file exports `PACK = { easy: [grids], medium: [grids], ... }`.
- Done when: a test confirms every puzzle in the pack has one solution and the right level.

**T10 Puzzle pack: Hard, Expert, Master**
- Files: `js/data/puzzles.js`
- Do: run the T09 script for each level and commit after each level. If a level is slow to find, stop at 100.
- Done when: the T09 test passes for all five levels.

**T11 Scoring**
- Files: `js/core/scoring.js`, `test/scoring.test.js`
- Do: base points are easy 50, medium 75, hard 100, expert 150, master 200. A placement earns twice the base within 5 seconds of the last one, falling evenly to the base at 30 seconds. A completed unit earns 5 times the base. The win bonus is `base * max(0, 60 - minutes)`, times 1.2 without mistakes and times 1.2 without hints. Round to whole numbers.
- Done when: tests cover each rule and its limits.

**T12 Moves: place, erase, notes**
- Files: `js/core/game.js`, `test/game.test.js`
- Do: givens cannot change. Placing a digit clears that cell's notes and, with `autoRemoveNotes`, the same note in its peers. A cell earns points once, and only if the digit makes no duplicate. Count mistakes against the solution. Save what is needed for undo in `history`.
- Done when: tests cover each rule, and the input game is never changed.

**T13 Undo, completed units, win and loss**
- Files: `js/core/game.js`, `test/game-end.test.js`
- Do: undo restores values, notes and score, but not mistakes or hints used. A unit or digit counts as done when complete without duplicates, once each. A full correct grid is a win and adds the bonus. A full wrong grid sends `fullButWrong`. Three mistakes with `mistakeLimit` is a loss.
- Done when: tests play the sample to a win, a loss and a wrong full grid.

**T14 Saving**
- Files: `js/store.js`, `test/store.test.js`
- Do: missing or damaged data falls back to defaults and never crashes. New settings get their default when old data is loaded. `startResult` marks any unfinished earlier game as abandoned. `importAll` checks the text before it replaces anything.
- Done when: tests use a fake storage object and cover damaged data and a full export and import.

**T15 Statistics maths**
- Files: `js/core/stats.js`, `test/stats.test.js`
- Do: returns `{ started, won, winRate, noMistakes, bestScore: { today, week, month, all }, bestTime, avgTime, currentStreak, bestStreak }`. Periods are `today week month year all`, in local time, with weeks starting on Monday. Times use won games only. A game still being played counts as started but does not break a streak.
- Done when: tests include 14 started and 13 won giving 93%, a broken streak, and empty data.

### Stage 3: playable game

**T16 Board**
- Files: `js/ui/board.js`, `css/board.css`
- Do: 9x9 grid with thick box lines, givens and own digits in different colours, 3x3 notes. Highlight the selected cell, its row, column and box, identical digits (also in notes), duplicates, visible mistakes, and hint cells. Each highlight follows its setting. `flash` and `popPoints` stay empty until T26.
- Done when: `npm run shot -- game` with the fixture shows all of these clearly.

**T17 Keypad and action bar**
- Files: `js/ui/keypad.js`, `css/keypad.css`
- Do: digits 1 to 9, a tick instead of a digit that is used 9 times (when `hideUsedNumbers` is on and notes are off), and Undo, Erase, Notes with an ON/OFF label, Hint with the number left.
- Done when: a screenshot shows it with notes on and off, and every button is at least 44 px high.

**T18 Game screen**
- Files: `js/screens/game.js`, `css/game.css`
- Do: join board, keypad, moves and store. Header shows score, difficulty, best score this month, and mistakes when visible. `params.level` starts a new game, otherwise continue the saved one. Save after every move.
- Done when: a Playwright script starts a game, places a digit, adds a note, undoes, reloads the page and finds the same game.

**T19 Timer and pause**
- Files: `js/ui/timer.js`, `js/ui/pause.js`, small additions to `game.js` screen
- Do: count only while the game is visible. Pause hides the board behind a panel with time, difficulty and Resume. Pause and save when the app goes to the background. Keep the screen on while playing if `autoLock` is off. `timer: false` hides the clock but still counts.
- Done when: a script shows that the time stops while paused and survives a reload.

**T20 Home screen**
- Files: `js/screens/home.js`, `css/home.css`, `js/ui/tabs.js`
- Do: Continue (level and time) if a game is saved, New Game with the five levels, a warning before replacing an unfinished game, and bottom tabs for Home, Statistics, Settings.
- Done when: screenshots show it with and without a saved game.

**T21 End of game**
- Files: `js/ui/end-panel.js`, `css/end-panel.css`, small additions to `game.js` screen
- Do: a win shows time, score, mistakes and any new best. A loss offers New Game. A full wrong grid says something is wrong without saying where. Record the result and clear the saved game.
- Done when: a script finishes the sample game and the result appears in the store.

### Stage 4: everything else

**T22 Settings screen**
- Files: `js/screens/settings.js`, `css/settings.css`
- Do: a switch with a short description for each setting in Contracts. Changes save at once and apply to the running game. Also reachable from the gear on the game screen.
- Done when: a script flips a switch, reloads and finds it kept.

**T23 Statistics screen**
- Files: `js/screens/stats.js`, `css/stats.css`
- Do: tabs per level, a period menu, cards for games, best score, time and streaks, and Reset with a confirmation.
- Done when: screenshots show it with sample results and empty.

**T24 Hints**
- Files: `js/core/hints.js`, `test/hints.test.js`, small additions to `game.js` screen
- Do: if a wrong digit is on the board, point to it first. Otherwise fill the easiest next cell, chosen with `nextStep`.
- Done when: tests cover both cases and the limit of three.

**T25 Smart Hints**
- Files: `js/ui/hint-panel.js`, texts in `js/core/hints.js`
- Do: with `smartHints` on, name the technique, explain it in one or two sentences, highlight the cells, then offer to apply it.
- Done when: every technique in the rater has a text, checked by a test.

**T26 Animations**
- Files: `css/fx.css`, `flash` and `popPoints` in `js/ui/board.js`
- Do: a wave over a completed unit, a pulse for a completed digit, floating points, and a short message when one move completes two or more units. Each follows its setting. Respect the iOS Reduce Motion option.
- Done when: a script triggers each one without errors, and none appears when its setting is off.

**T27 Sounds and vibration**
- Files: `js/ui/fx.js`
- Do: short sounds made in code with Web Audio, so there are no audio files. Start audio on the first tap, as iOS requires. Vibration uses `navigator.vibrate` where it exists and the hidden switch trick on iPhone, and does nothing if neither works.
- Done when: no errors in Chromium, and nothing plays when the settings are off.

**T28 Number-first input**
- Files: small additions to `js/ui/keypad.js` and the `game.js` screen
- Do: with `numberFirst` on, holding a digit locks it and each tapped cell gets it. Tapping the digit again unlocks it. Works with notes too.
- Done when: a script fills two cells with one locked digit.

**T29 Backup and restore**
- Files: `js/ui/backup.js`, two buttons on the settings screen
- Do: export through the iPhone share sheet, with a normal download if sharing is not available. Import from a file, with a confirmation before replacing data.
- Done when: a script exports, clears storage, imports and finds the same statistics.

**T30 Install help**
- Files: `js/ui/install-help.js`
- Do: when opened in Safari and not from the Home Screen, show the steps to add it. Show "Ready for offline use" once all files are saved.
- Done when: it appears in a browser tab and stays hidden in Home Screen mode.

**T31 Final iPhone check** 📱
- Files: fixes only
- Do: on the iPhone, in airplane mode: open from the Home Screen, play a full game, close and reopen in the middle, lock the phone, check statistics, back up and restore. Then share the link with a second iPhone and repeat the install.
- Done when: every step works, or each problem is added here as a new small task.

## Later

- Daily Challenges: the date picks the puzzle, so two phones get the same one without a server.
- Dark mode.
- Extreme level.
