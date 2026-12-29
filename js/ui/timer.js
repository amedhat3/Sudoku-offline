// Counts whole seconds while it runs.
const TICK = 200;
const LONGEST = 1000; // a longer gap means that iOS froze the app, so it does not count as play time

export function createTimer(onSecond) {
  let timer = null;
  let last = 0;
  let ms = 0;

  function tick() {
    const now = performance.now(); // not the wall clock, which jumps when the time zone changes
    ms += Math.min(now - last, LONGEST);
    last = now;
    while (ms >= 1000) { ms -= 1000; onSecond(); }
  }

  return {
    start() {
      if (timer !== null) return;
      last = performance.now();
      timer = setInterval(tick, TICK);
    },
    stop() {
      clearInterval(timer);
      timer = null;
    },
  };
}
