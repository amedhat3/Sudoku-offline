// Shows one screen at a time. See PLAN.md, "Contracts".
export function createRouter({ root, ctx, load }) {
  let cleanUp;
  let latest = 0;

  return async function go(name, params = {}) {
    const mine = ++latest;
    const screen = await load(name);
    if (mine !== latest) return; // a newer change came in while this one was loading
    cleanUp?.();
    root.replaceChildren();
    root.dataset.screen = name;
    cleanUp = screen.mount(root, ctx, params);
  };
}
