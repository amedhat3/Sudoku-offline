// Techniques for expert and master puzzles.
import { DIGITS, PEERS, UNITS } from './grid.js';
import { choose, elimination, has, removals, sizeOf } from './rater-tools.js';

// X-Wing (n = 2) and Swordfish (n = 3): in n lines a digit only fits in the same n crossing lines.
export function fish(cands, n, technique) {
  const rows = UNITS.slice(0, 9);
  const columns = UNITS.slice(9, 18);
  for (const [lines, crossing] of [[rows, columns], [columns, rows]]) {
    for (const digit of DIGITS) {
      const places = lines.map((line) => line.filter((c) => has(cands[c], digit)));
      const usable = [...lines.keys()].filter((i) => places[i].length >= 2 && places[i].length <= n);
      for (const chosen of choose(usable, n)) {
        const cells = chosen.flatMap((i) => places[i]);
        const covers = crossing.filter((line) => line.some((c) => cells.includes(c)));
        if (covers.length !== n) continue;
        const others = covers.flat().filter((c) => !cells.includes(c));
        const step = elimination(technique, cells, removals(cands, others, 1 << digit));
        if (step) return step;
      }
    }
  }
  return null;
}

// The pivot has two digits. Whichever is right, one of the wings becomes the shared digit.
export function xyWing(cands) {
  const pairs = [...cands.keys()].filter((i) => sizeOf(cands[i]) === 2);
  for (const pivot of pairs) {
    const wings = pairs.filter((i) => PEERS[pivot].includes(i) && sizeOf(cands[i] & cands[pivot]) === 1);
    for (const [a, b] of choose(wings, 2)) {
      const shared = cands[a] & cands[b] & ~cands[pivot];
      if (sizeOf(shared) !== 1 || (cands[a] | cands[b]) !== (cands[pivot] | shared)) continue;
      const seen = PEERS[a].filter((c) => c !== pivot && PEERS[b].includes(c));
      const step = elimination('xyWing', [pivot, a, b], removals(cands, seen, shared));
      if (step) return step;
    }
  }
  return null;
}
