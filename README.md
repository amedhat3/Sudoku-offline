# Offline Sudoku

A free Sudoku game for iPhone that works without internet. No App Store, no ads, no account.

**Play: https://amedhat3.github.io/Sudoku-offline/**

## Install it on an iPhone

1. Open the link in **Safari**.
2. Tap **Share** (on newer iPhones it is inside the **...** menu), then **Add to Home Screen**.
3. Open the new icon once while you are online, so the game can save itself on the phone.

From then on it works in airplane mode. Your games and statistics stay on your phone only, so deleting the icon deletes them.

## For developers

Plain HTML, CSS and JavaScript, no build step. The plan and the rules are in [PLAN.md](PLAN.md).

```
npm start                 # serve the app on http://localhost:8080/Sudoku-offline/
npm run verify            # check all finished tasks
npm run verify -- T05     # check one task and all finished ones
```
