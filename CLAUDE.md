# Offline Sudoku

Single-player Sudoku PWA for iPhone. Plain HTML, CSS and JS modules, no build step, no runtime packages.

- `PLAN.md` is the source of truth. Do one task at a time and follow its "How to work through this plan" steps in order.
- Read only its Decisions, Contracts and that task. Do not read the whole codebase.
- **Tests before code, in separate commits.** `npm run verify -- Txx --red` before the tests commit, `npm run verify -- Txx` before the code commit. Never mark a task done without PASS, and never weaken or skip a test to get there.
- Marks: `[ ]` not started, `[t]` tests written, `[~]` waiting for the user's iPhone check, `[x]` done.
- Keep replies and code short. No new dependencies.
- Each task has a GitHub issue with its details, with the same number as the task (T05 is #5).
- The user has approved merging a task into `main` once its verify says PASS.
