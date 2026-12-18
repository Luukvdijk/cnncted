/** Runs `fn` once the first-visit loader has left (or right away when there is none). */
export function afterLoader(fn: () => void) {
  const w = window as unknown as { __loaderDone?: boolean };
  if (w.__loaderDone || document.getElementById("loader")?.dataset.state !== "loading") {
    fn();
    return () => {};
  }
  window.addEventListener("loader:done", fn, { once: true });
  return () => window.removeEventListener("loader:done", fn);
}
