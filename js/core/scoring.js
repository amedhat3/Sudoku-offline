// Points. The rules are in issue #11.
const BASE = { easy: 50, medium: 75, hard: 100, expert: 150, master: 200 };

// Double up to 5 seconds after the last digit, falling evenly to the base at 30 seconds.
export function placementPoints(level, gapSeconds) {
  const slow = Math.min(1, Math.max(0, (gapSeconds - 5) / 25));
  return Math.round(BASE[level] * (2 - slow));
}

export const unitPoints = (level) => BASE[level] * 5;

export function winBonus({ level, elapsed, mistakes, hintsUsed }) {
  const time = BASE[level] * Math.max(0, 60 - elapsed / 60);
  return Math.round(time * (mistakes ? 1 : 1.2) * (hintsUsed ? 1 : 1.2));
}
