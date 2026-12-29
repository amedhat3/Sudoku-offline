export const LEVELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert', master: 'Master' };

export const number = (n) => n.toLocaleString('en-US');

// 65 becomes 1:05, 3760 becomes 1:02:40.
export function clock(seconds) {
  const two = (n) => String(n).padStart(2, '0');
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  return `${h ? `${h}:${two(m)}` : m}:${two(seconds % 60)}`;
}
