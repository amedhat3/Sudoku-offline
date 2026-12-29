# Offline Sudoku: build plan

A single-player Sudoku web app (PWA). It is added to the iPhone Home Screen, works in airplane mode, costs nothing to host, and is shared by link.

## How to work through this plan

To build, start a session and say: **"Do the next task in PLAN.md"**. A new session per task uses the fewest tokens.

Every task has a GitHub issue with the motivation, requirements, corner cases, checks and tests. This file has the order, the shared decisions and contracts, and the checks that `npm run verify` reads.

Tests come first. Every task has three kinds of checks:

- **A, acceptance:** what you get as a player. Run in a browser that acts like an iPhone, or against the finished function when there is no screen yet.
- **B, behaviour:** the rules inside, including edge cases.
- **P, iPhone:** things only you can check on a real phone.

Steps for each task:

1. **Pick.** Take the first task marked `[t]`, otherwise the first `[ ]` whose "Needs" are all `[x]`. A task marked `[~]` counts as done for "Needs", but remind the user of its open iPhone checks.
2. **Read** only Decisions, Contracts, that one task and its issue (`gh api repos/amedhat3/sudoku-offline/issues/5 --jq .body`). Open other files only if they are named there.
3. **Tests.** Write one test per A and B check, named `T05 A1: ...`, in `test/T05-<name>.acceptance.test.js` and `test/T05-<name>.behavior.test.js`. Run `npm run verify -- T05 --red`: it passes only when every check has a test and they fail. Mark the task `[t]`, commit as `T05 tests: solver`, push.
4. **Code.** Write the code until `npm run verify -- T05` says PASS. It runs this task's checks and those of every finished task, so a break shows up at once. Do not edit the tests here. If a test is wrong, fix it in its own commit and tell the user why. After PASS, break one line on purpose in a scratch copy and make sure a test notices.
5. **Finish.** Mark the task `[x]`, or `[~]` if it has P checks. Commit as `T05: solver` with `Closes #5`, or `Refs #5` while P checks are open. Push, and merge into `main` once verify says PASS. Show the user the result and the screenshots from `test-output/`.

**If a session dies in the middle:** start again and say the same sentence. The mark shows where to continue: `[ ]` starts with the tests, `[t]` has its tests and only needs the code. Finished tasks are never redone.

**If something breaks later:** each task is one tested commit, so `npm run verify` names the broken task and only the current commit can be the cause.

**Size limit:** about 150 new lines of code and 3 files per task, tests not counted. If a task grows past that, split it in this file (T18a, T18b), finish the first half and stop.

## Status

`[ ]` not started, `[t]` tests written, `[~]` waiting for your iPhone check, `[x]` done. 📱 = has iPhone checks.

| Done | Task | Needs | Issue |
|---|---|---|---|
| | **Stage 1: online and offline-capable** | | |
| [x] | T00 Test setup | none | |
| [x] | T01 App shell | T00 | [#1](../../issues/1) |
| [~] | T02 Publish to GitHub Pages 📱 | T01 | [#2](../../issues/2) |
| [~] | T03 Offline support 📱 | T02 | [#3](../../issues/3) |
| | **Stage 2: game logic, no screens** | | |
| [x] | T04 Grid helpers | T01 | [#4](../../issues/4) |
| [x] | T05 Solver | T04 | [#5](../../issues/5) |
| [x] | T06 Shuffle and pick a puzzle | T05 | [#6](../../issues/6) |
| [x] | T07 Difficulty rater, basic | T04 | [#7](../../issues/7) |
| [x] | T08 Difficulty rater, advanced | T07 | [#8](../../issues/8) |
| [x] | T09 Puzzle pack: Easy, Medium | T05, T07 | [#9](../../issues/9) |
| [x] | T10 Puzzle pack: Hard, Expert, Master | T08, T09 | [#10](../../issues/10) |
| [x] | T11 Scoring | T01 | [#11](../../issues/11) |
| [x] | T12 Moves: place, erase, notes | T04, T11 | [#12](../../issues/12) |
| [x] | T13 Undo, completed units, win and loss | T12 | [#13](../../issues/13) |
| [x] | T14 Saving | T01 | [#14](../../issues/14) |
| [x] | T15 Statistics maths | T01 | [#15](../../issues/15) |
| | **Stage 3: playable game** | | |
| [x] | T16 Board | T04 | [#16](../../issues/16) |
| [x] | T17 Keypad and action bar | T01 | [#17](../../issues/17) |
| [~] | T18 Game screen 📱 | T06, T09, T13, T14, T15, T16, T17 | [#18](../../issues/18) |
| [~] | T19 Timer and pause 📱 | T18 | [#19](../../issues/19) |
| [x] | T20 Home screen | T18 | [#20](../../issues/20) |
| [~] | T21 End of game 📱 | T20 | [#21](../../issues/21) |
| | **Stage 4: everything else** | | |
| [x] | T22 Settings screen | T18 | [#22](../../issues/22) |
| [x] | T23 Statistics screen | T14, T15 | [#23](../../issues/23) |
| [x] | T24 Hints | T08, T18 | [#24](../../issues/24) |
| [x] | T25 Smart Hints | T24 | [#25](../../issues/25) |
| [x] | T26 Animations | T18 | [#26](../../issues/26) |
| [~] | T27 Sounds and vibration 📱 | T18 | [#27](../../issues/27) |
| [x] | T28 Number-first input | T18 | [#28](../../issues/28) |
| [~] | T29 Backup and restore 📱 | T22 | [#29](../../issues/29) |
| [~] | T30 Install help 📱 | T03 | [#30](../../issues/30) |
| [~] | T31 Final iPhone check 📱 | all | [#31](../../issues/31) |
| [t] | T32 New line on the home screen | T20 | [#32](../../issues/32) |

The game is playable after T21.

## Decisions

- **Plain HTML, CSS and JavaScript modules.** No framework, no build step, no runtime packages. GitHub Pages serves the repo root of `main` as it is.
- **Tests use only what is already there:** the Node test runner and the Playwright browser of the cloud session. They run in Chromium set up like an iPhone 15, not in Safari, which is why P checks exist.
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
js/main.js            start-up, list of built screens
js/router.js          screen switching
js/core/*.js          pure logic, no DOM, tested with node
js/store.js           saving
js/data/puzzles.js    PACK, all levels from js/data/<level>.js (generated)
js/ui/*.js            components
js/screens/*.js       home, game, stats, settings
test/Txx-*.test.js    tests of one task
test/fixtures.js      sample puzzle, game and settings
test/helpers/app.js   opens the app as an iPhone, takes screenshots
tools/verify.mjs      npm run verify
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
pickPuzzle(pack, level, rng, recentIds = [])  // Puzzle, id is 'hard-17' (place in the pack)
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
getHint(game, selected)       // { kind: 'place' | 'wrong', cell, digit, technique, title, text, highlight: [cells] }
applyHint(game, hint, settings)      // { game, events }
// core/stats.js
computeStats(results, { level, period, now })
```

`scoredUnits` holds unit numbers 0 to 26, and `26 + digit` for a completed digit.

**Events:** `{type:'placed', cell, digit, points}`, `{type:'mistake', cell}` (only when mistakes are visible), `{type:'unitDone', cells}`, `{type:'digitDone', digit}`, `{type:'fullButWrong'}`, `{type:'won'}`, `{type:'lost'}`.

**Store:** `createStore(storage = localStorage)` returns `loadSettings, saveSettings, loadGame, saveGame(game | null), loadResults, startResult(game), finishResult(game, result, now), clearResults(), exportAll(), readBackup(text), importAll(text), isHelpClosed(), closeHelp()`. `readBackup` and `importAll` return `{ ok, games }` or `{ ok: false, error }`.

**Screen switching:** `createRouter({ root, ctx, load })` returns `go(screen, params)`. `load(name)` gives a promise of the screen module. `main.js` imports every built screen at start and lists it in `SCREENS`. A task that adds a screen adds it there. Any other name shows `js/screens/soon.js`. In the address, `?screen=game&level=hard` opens a screen, and everything except `screen` becomes `params`. All CSS files are linked in `index.html`.

**Screens:** each exports `mount(root, ctx, params)` and returns a clean-up function. `ctx = { store, settings, go(screen, params), fx }`, where `fx.sound(name)` plays `digit note mistake unit won lost` and `fx.haptic()` gives a light tap.

**Components:**

```js
createBoard({ onCell })       // { el, update({ game, selected, settings, highlight, focusDigit }), flash(cells), pulse(cells), popPoints(cell, n) }
createKeypad({ onDigit, onDigitHold, onAction })
                              // { el, update({ game, notesOn, hintsLeft, lockedDigit, settings }) }
                              // actions: 'undo' 'erase' 'notes' 'hint'
```

**Test hooks.** Tests find things only through these attributes, so the design can change freely:

| Where | Attributes |
|---|---|
| `#app` | `data-screen="home"` |
| Board cell | `data-cell="0"`, `data-value="5"` (empty is `0`), `data-notes="1 3"`, `data-state` with any of `given selected area same duplicate mistake hint` |
| Keypad | `data-digit="5"`, `data-action="undo"`, and `data-state` with `used`, `locked` or `on` |
| Navigation | `data-go="settings"` |
| Home | `data-level="hard"`, `data-action="continue"` |
| Settings | `data-setting="autoCheck"` on the checkbox |
| Statistics | `data-stat="winRate"`, `data-period="week"`, `data-level="hard"` |
| Effects | animations named `wave`, `pulse` and `points` |
| Anything else | `data-testid`: `toast score time mistakes pause pause-panel resume end-panel hint-panel confirm cancel new-game again wrong-panel keep-looking confirm-panel message-panel close install-help help-close offline-ready export import reset` |

## Tasks

Lines starting with A, B or P are the checks. `npm run verify` reads them from here, so a check without a test cannot pass.

### Stage 1: online and offline-capable

**T00 Test setup**
- Files: `tools/verify.mjs`, `tools/serve.mjs`, `test/helpers/app.js`, `test/fixtures.js`, `test/blank.html`
- Do: check one task at a time from the list in this file, plus all finished tasks. Serve the app in a subfolder like GitHub Pages does.
- A1 a finished task passes and lists what is left for the iPhone
- A2 breaking an earlier task fails and names it
- B1 a check without a test fails
- B2 a skipped test does not count
- B3 `--red` accepts failing tests and refuses passing ones
- B4 tests that are not committed yet fail
- B5 a test file that cannot load fails

**T01 App shell**
- Files: `index.html`, `css/base.css`, `js/main.js`, `js/router.js`, `js/screens/soon.js`, `js/screens/home.js` (name only), `.nojekyll`
- Do: page with colour and spacing variables, iPhone safe areas, no double-tap zoom, no text selection. Screen switching as in Contracts.
- A1 opening the app shows the home screen with the name "Offline Sudoku"
- A2 opening a screen that does not exist shows "Coming soon" and a button back to home
- A3 the page fits an iPhone without sideways scrolling, and double-tap does not zoom
- B1 changing screens runs the old screen's clean-up once, then mounts the new one with its params
- B2 the app has no absolute addresses, so it works in a subfolder
- B3 after two quick changes only the last screen is mounted

**T02 Publish to GitHub Pages** 📱
- Files: `README.md`
- Do: the user makes the repo public (Settings, General, Danger Zone, Change visibility) and turns on Pages (Settings, Pages, Deploy from a branch, `main`, root folder). Claude cannot change repo settings from a cloud session. README gets the link and the steps: open in Safari, Share, Add to Home Screen.
- B1 the README has the link and the install steps
- P1 the link opens the app on your iPhone

**T03 Offline support** 📱
- Files: `manifest.webmanifest`, `sw.js`, `tools/precache.mjs` (writes `sw-files.js`), icons
- Do: `npm run precache` lists every app file plus a hash of their contents. The service worker saves all of them on install and answers from the cache first. A new hash means a new cache and the old one is removed. Register with `updateViaCache: 'none'`. Call `navigator.storage.persist()`. From now on **every task runs `npm run precache` before its commit**.
- A1 after one visit the app opens again with the network off
- A2 after an update, the next visits show the new version and the old cache is gone
- B1 `sw-files.js` lists every app file and is up to date
- B2 the manifest has a name, icons, a relative start address and standalone display
- B3 an update that is cut off leaves the old version working and arrives later
- P1 add the app to the Home Screen, turn on airplane mode, open it from the icon

### Stage 2: game logic, no screens

**T04 Grid helpers**
- Files: `js/core/grid.js`
- A1 on the sample puzzle, the allowed digits of the first empty cell are exactly 1, 2 and 4
- B1 there are 27 units of 9 cells, and every cell has 20 different peers
- B2 a filled cell has no candidates
- B3 two equal digits in a row, column or box are both reported as conflicts, and a correct grid has none

**T05 Solver**
- Files: `js/core/solver.js`
- Do: backtracking that always picks the cell with the fewest candidates.
- A1 the sample puzzle is solved correctly
- B1 a grid that breaks the rules has no solution
- B2 an empty grid counts 2 solutions and stops there
- B3 the sample counts exactly 1 solution
- B4 a 17-clue puzzle is solved in under one second

**T06 Shuffle and pick a puzzle**
- Files: `js/core/shuffle.js`
- Do: `pickPuzzle` takes the pack as a parameter and solves the shuffled grid to fill in `solution`.
- A1 starting the same level many times gives puzzles that look different
- B1 100 shuffles keep the number of givens and exactly one solution
- B2 the same seed gives the same puzzle
- B3 the puzzle has the asked level and its solution fits its givens
- B4 recently played puzzles are not picked while others are left

**T07 Difficulty rater, basic**
- Files: `js/core/rater.js`
- Do: naked and hidden singles, locked candidates, naked and hidden pairs, tried from easiest to hardest.
- A1 the sample puzzle is solved by logic alone and rated medium
- B1 finds naked singles and hidden singles
- B2 finds locked candidates
- B3 finds naked pairs and hidden pairs
- B4 always offers the easiest technique first
- B5 returns null when logic is not enough

**T08 Difficulty rater, advanced**
- Files: `js/core/rater-advanced.js`, a small hook in `rater.js`
- Do: naked and hidden triples, X-Wing, XY-Wing, Swordfish.
- A1 a puzzle that needs an X-Wing is rated expert, and one that needs an XY-Wing is rated master
- B1 finds naked and hidden triples
- B2 finds X-Wing and Swordfish
- B3 finds XY-Wing
- B4 no step ever removes a digit of the solution

**T09 Puzzle pack: Easy, Medium**
- Files: `tools/build-puzzles.mjs`, `js/data/puzzles.js`
- Do: `node tools/build-puzzles.mjs medium 200` creates puzzles for one level and saves after each one it finds, so it can be stopped and continued. The data file exports `PACK = { easy: [grids], medium: [grids], ... }`.
- A1 every easy and medium puzzle has one solution and the right level
- B1 the pack has at least 200 different puzzles for each of the two levels
- B2 stopping and restarting the script keeps the puzzles already found

**T10 Puzzle pack: Hard, Expert, Master**
- Files: `js/data/puzzles.js`
- Do: run the T09 script for each level, aiming for 200, and commit the pack after each level. If a level is slow to find, stop at 100.
- A1 every hard, expert and master puzzle has one solution, the right level and needs no guessing
- B1 the pack has at least 100 different puzzles for each of the three levels
- B2 shuffling a puzzle does not change its level

**T11 Scoring**
- Files: `js/core/scoring.js`
- Do: base points are easy 50, medium 75, hard 100, expert 150, master 200. A placement earns twice the base within 5 seconds of the last one, falling evenly to the base at 30 seconds. A completed unit earns 5 times the base. The win bonus is `base * max(0, 60 - minutes)`, times 1.2 without mistakes and times 1.2 without hints. Round to whole numbers.
- A1 a fast hard game scores more than a slow one, and a hard game more than an easy one
- B1 placement points are double up to 5 seconds, the base from 30 seconds, and fall evenly between
- B2 a unit earns 5 times the base
- B3 the win bonus is never negative and is higher without mistakes and without hints
- B4 all points are whole numbers

**T12 Moves: place, erase, notes**
- Files: `js/core/game.js`
- Do: givens cannot change. Placing a digit clears that cell's notes and, with `autoRemoveNotes`, the same note in its peers. A cell earns points once, and only if the digit makes no duplicate. Count mistakes against the solution. Save what is needed for undo in `history`.
- A1 a player can place, change and erase a digit and add and remove notes
- B1 givens cannot be changed, erased or given notes
- B2 placing a digit clears the cell's notes, and the same note in its peers only when `autoRemoveNotes` is on
- B3 a cell earns points once, and none while the digit is a duplicate
- B4 a wrong digit counts as a mistake but sends no `mistake` event while mistakes are hidden, and earns the same points as a right one
- B5 the game passed in is never changed
- B6 moves that change nothing leave no undo step

**T13 Undo, completed units, win and loss**
- Files: `js/core/game.js`
- Do: undo restores values, notes and score, but not mistakes or hints used. A unit or digit counts as done when complete without duplicates, once each. A full correct grid is a win and adds the bonus. A full wrong grid sends `fullButWrong`. Three mistakes with `mistakeLimit` is a loss.
- A1 filling the sample correctly ends in a win with a bonus
- A2 undoing every move brings back the starting board
- B1 undo restores notes and score but not mistakes or hints used
- B2 a completed row, column, box and digit are each announced once
- B3 a full wrong grid sends `fullButWrong` and the game goes on
- B4 the third mistake ends the game only when `mistakeLimit` is on
- B5 a finished game accepts no more moves
- B6 undoing and placing again quickly earns no extra points

**T14 Saving**
- Files: `js/store.js`
- Do: missing or damaged data falls back to defaults and never crashes. New settings get their default when old data is loaded. `startResult` marks any unfinished earlier game as abandoned. `importAll` checks the text before it replaces anything.
- A1 a saved game, settings and results are the same after a restart
- A2 an export imported on an empty phone brings everything back
- B1 missing or damaged data gives defaults and never crashes
- B2 settings added later get their default when old data is loaded
- B3 starting a new game marks the unfinished one as abandoned
- B4 importing a wrong file changes nothing and returns an error
- B5 every key starts with `sudoku.v1.`

**T15 Statistics maths**
- Files: `js/core/stats.js`
- Do: returns `{ started, won, winRate, noMistakes, bestScore: { today, week, month, all }, bestTime, avgTime, currentStreak, bestStreak }`. Periods are `today week month year all`, in local time, with weeks starting on Monday. Times use won games only. A game still being played counts as started but does not break a streak.
- A1 14 games started with 13 won gives a win rate of 93%
- B1 streaks break on a loss or an abandoned game, not on the game being played
- B2 best and average time use won games only
- B3 each period starts at the right local time, and weeks start on Monday
- B4 levels are kept apart
- B5 no games gives zeros and empty times without errors

### Stage 3: playable game

**T16 Board**
- Files: `js/ui/board.js`, `css/board.css`
- Do: 9x9 grid with thick box lines, givens and own digits in different colours, 3x3 notes. Highlight the selected cell, its row, column and box, identical digits (also in notes), duplicates, visible mistakes, and hint cells. Each highlight follows its setting. `flash` and `popPoints` stay empty until T26.
- A1 the sample board shows its 30 givens, own digits and notes, with a screenshot
- A2 tapping a cell reports it, and selecting it highlights its row, column, box and equal digits
- B1 duplicates are marked, and mistakes only when `autoCheck` or `mistakeLimit` is on
- B2 each highlight disappears when its setting is off
- B3 a given and an own digit look different, and the board fits the screen width

**T17 Keypad and action bar**
- Files: `js/ui/keypad.js`, `css/keypad.css`
- Do: digits 1 to 9, a tick instead of a digit that is used 9 times (when `hideUsedNumbers` is on and notes are off), and Undo, Erase, Notes with an ON/OFF label, Hint with the number left.
- A1 tapping digits and Undo, Erase, Notes and Hint reports the right action, with a screenshot for notes on and off
- B1 a digit used 9 times becomes a tick, but not while notes are on or `hideUsedNumbers` is off
- B2 the Notes label shows ON or OFF, and Hint shows how many are left
- B3 every button is at least 44 px high
- B4 holding a digit reports a hold and not a tap

**T18 Game screen**
- Files: `js/screens/game.js`, `css/game.css`
- Do: join board, keypad, moves and store. Header shows score, difficulty, best score this month, and mistakes when visible. `params.level` starts a new game, otherwise continue the saved one. Save after every move.
- A1 a player starts a hard game, places a digit, adds a note and undoes
- A2 closing and reopening the app continues the same game
- A3 the header shows score, difficulty and best score this month
- B1 a new game is recorded in the store once
- B2 the number of mistakes is shown only when mistakes are visible
- B3 the game is saved after every move
- B4 the whole game fits without scrolling on every iPhone since the SE
- P1 play a few minutes: digits are easy to hit and nothing zooms or scrolls

**T19 Timer and pause**
- Files: `js/ui/timer.js`, `js/ui/pause.js`, small additions to `game.js` screen
- Do: count only while the game is visible. Pause hides the board behind a panel with time, difficulty and Resume. Pause and save when the app goes to the background. Keep the screen on while playing if `autoLock` is off. `timer: false` hides the clock but still counts.
- A1 Pause hides the board and stops the clock, and Resume continues it
- A2 the time survives closing the app
- B1 going to the background pauses and saves
- B2 with `timer` off the clock is hidden but still counts
- B3 the screen is kept on only while playing and only when `autoLock` is off
- P1 lock the phone during a game: the time did not run, and the screen stays on while playing

**T20 Home screen**
- Files: `js/screens/home.js`, `css/home.css`, `js/ui/tabs.js`
- Do: Continue (level and time) if a game is saved, New Game with the five levels, a warning before replacing an unfinished game, and bottom tabs for Home, Statistics, Settings.
- A1 with a saved game, Continue shows its level and time and opens it
- A2 without a saved game there is no Continue, and tapping a level starts a game
- B1 a new game asks first when another one is unfinished, and cancel keeps the old one
- B2 the tabs open Home, Statistics and Settings and mark the current one

**T21 End of game**
- Files: `js/ui/end-panel.js`, `css/end-panel.css`, small additions to `game.js` screen
- Do: a win shows time, score, mistakes and any new best. A loss offers New Game. A full wrong grid says something is wrong without saying where. Record the result and clear the saved game.
- A1 finishing the puzzle shows time, score, mistakes and a new best when there is one
- A2 after a win, New Game leads to the levels and there is nothing to continue
- B1 the win is recorded once, also when the page is reloaded on the end panel
- B2 a loss shows its own panel and is recorded as lost
- B3 a full wrong grid says something is wrong without saying where, and the game goes on
- P1 play one full game to the end

### Stage 4: everything else

**T22 Settings screen**
- Files: `js/screens/settings.js`, `css/settings.css`
- Do: a switch with a short description for each setting in Contracts. Changes save at once and apply to the running game. Also reachable from the gear on the game screen.
- A1 a changed setting is still changed after a restart
- A2 the gear opens settings from a game, and going back continues that game with the new setting
- B1 every setting in Contracts has a switch with a description and the right default

**T23 Statistics screen**
- Files: `js/screens/stats.js`, `css/stats.css`
- Do: tabs per level, a period menu, cards for games, best score, time and streaks, and Reset with a confirmation.
- A1 with sample results, each level shows its games, scores, times and streaks, with a screenshot
- A2 choosing a period changes the numbers
- B1 with no games the screen shows zeros and dashes
- B2 Reset asks first, cancel keeps everything, and it does not touch settings or the current game

**T24 Hints**
- Files: `js/core/hints.js`, small additions to `game.js` screen
- Do: if a wrong digit is on the board, point to it first. Otherwise fill the easiest next cell, chosen with `nextStep`.
- A1 tapping Hint fills one correct cell and the number left goes down
- B1 with a wrong digit on the board, the hint points to it instead
- B2 the fourth hint does nothing
- B3 the hint uses the easiest next step
- B4 a hint earns no placement points

**T25 Smart Hints**
- Files: `js/ui/hint-panel.js`, texts in `js/core/hints.js`
- Do: with `smartHints` on, name the technique, explain it in one or two sentences, highlight the cells, then offer to apply it.
- A1 with `smartHints` on, Hint names the technique, explains it, highlights the cells and applies only when accepted
- B1 every technique in the rater has its own text
- B2 closing the panel without accepting uses no hint

**T26 Animations**
- Files: `css/fx.css`, `flash` and `popPoints` in `js/ui/board.js`
- Do: a wave over a completed unit, a pulse for a completed digit, floating points, and a short message when one move completes two or more units. Each follows its setting. Respect the iOS Reduce Motion option.
- A1 completing a row plays the wave, and completing two units at once shows a message
- B1 each effect is missing when its setting is off
- B2 with Reduce Motion nothing moves
- B3 effects never depend on whether a digit is right

**T27 Sounds and vibration**
- Files: `js/ui/fx.js`
- Do: short sounds made in code with Web Audio, so there are no audio files. Start audio on the first tap, as iOS requires. Vibration uses `navigator.vibrate` where it exists and the hidden switch trick on iPhone, and does nothing if neither works.
- A1 placing a digit, completing a unit and winning each ask for a different sound
- B1 nothing plays or vibrates when the settings are off
- B2 no sound is created before the first tap
- B3 a browser without vibration or audio gives no errors
- P1 you hear the sounds, feel the vibration if the trick works, and your music keeps playing

**T28 Number-first input**
- Files: small additions to `js/ui/keypad.js` and the `game.js` screen
- Do: with `numberFirst` on, holding a digit locks it and each tapped cell gets it. Tapping the digit again unlocks it. Works with notes too.
- A1 with `numberFirst` on, holding a digit locks it and fills two cells tapped after it
- B1 tapping the locked digit unlocks it
- B2 with notes on, the locked digit adds notes
- B3 with `numberFirst` off, holding a digit does nothing special

**T29 Backup and restore**
- Files: `js/ui/backup.js`, two buttons on the settings screen
- Do: export through the iPhone share sheet, with a normal download if sharing is not available. Import from a file, with a confirmation before replacing data.
- A1 exporting, clearing the phone and importing brings back the same statistics and settings
- B1 import asks before replacing, and cancel changes nothing
- B2 a wrong file shows a message and changes nothing
- B3 without a share sheet the file is downloaded
- P1 save a backup to Files through the share sheet and import it again

**T30 Install help**
- Files: `js/ui/install-help.js`
- Do: when opened in Safari and not from the Home Screen, show the steps to add it. Show "Ready for offline use" once all files are saved.
- A1 in a normal browser tab the install steps are shown, and in Home Screen mode they are not
- A2 "Ready for offline use" appears only after all files are saved
- B1 closing the help keeps it closed next time
- P1 someone who has never seen the app can install it from the link without your help

**T31 Final iPhone check** 📱
- Files: fixes only
- Do: on the iPhone, in airplane mode: open from the Home Screen, play a full game, close and reopen in the middle, lock the phone, check statistics, back up and restore. Then share the link with a second iPhone and repeat the install.
- A1 one long run passes with the network off: new game, notes, hint, reopen, win, statistics, export and import
- P1 in airplane mode, play a full game from the Home Screen, closing the app once in the middle
- P2 install it on a second iPhone from the link and repeat

### Backlog: added after the first plan

**T32 New line on the home screen**
- Files: `js/screens/home.js`
- Do: the line under the title becomes "No ads, no tracking, no cookies. Just fun! 🎉". A test keeps the claim true.
- A1 the home screen shows the new line and the old one is gone
- B1 playing a game sets no cookies and contacts no other server

## Later

- Daily Challenges: the date picks the puzzle, so two phones get the same one without a server.
- Dark mode.
- Extreme level.
