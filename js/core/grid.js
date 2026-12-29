// Facts about the 9x9 grid. Cells are 0 to 80, digits in a bitmask are 1 << digit.
const nine = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const ALL_DIGITS = 0b1111111110;
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// Rows 0 to 8, columns 9 to 17, boxes 18 to 26.
export const UNITS = [
  ...nine.map((r) => nine.map((c) => r * 9 + c)),
  ...nine.map((c) => nine.map((r) => r * 9 + c)),
  ...nine.map((b) => nine.map((k) =>
    (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3))),
];

export const UNITS_OF = Array.from({ length: 81 }, (_, i) =>
  UNITS.flatMap((unit, u) => (unit.includes(i) ? [u] : [])));

export const PEERS = Array.from({ length: 81 }, (_, i) =>
  [...new Set(UNITS_OF[i].flatMap((u) => UNITS[u]))].filter((p) => p !== i));

export function candidates(values, cell) {
  if (values[cell]) return 0;
  let mask = ALL_DIGITS;
  for (const p of PEERS[cell]) mask &= ~(1 << values[p]);
  return mask;
}

export function conflicts(values) {
  const found = new Set();
  values.forEach((digit, i) => {
    if (digit && PEERS[i].some((p) => values[p] === digit)) found.add(i);
  });
  return found;
}
