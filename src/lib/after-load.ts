/**
 * True when the reader is on a slow or metered connection: Data Saver is on,
 * the browser rates the link as 3G or worse, or the reader asked for reduced
 * data. Then no film or clip starts on its own; the posters stay, and the
 * play buttons still work for anyone who wants the video anyway.
 *
 * navigator.connection is Chromium only. Elsewhere this is false and nothing
 * changes, because the films already wait for the page to load (below).
 */
export function slowNetwork(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c?.saveData) return true;
  if (c?.effectiveType && ['slow-2g', '2g', '3g'].includes(c.effectiveType)) return true;
  return window.matchMedia('(prefers-reduced-data: reduce)').matches;
}

/**
 * Runs `fn` once the page has finished loading and the browser is idle.
 *
 * For the hero films. A video with `autoplay` starts downloading at once,
 * and a megabyte of film competes with the fonts and the poster for the
 * first paint, which is what a phone on a slow connection waits on. So the
 * films load with preload="none" and only start here, after everything the
 * first screen needs has arrived. The poster shows until then.
 *
 * On a slow connection (see slowNetwork) `fn` never runs, and `skipped` runs
 * instead, so a player can show its Play state.
 */
export function afterLoad(fn: () => void, skipped?: () => void) {
  if (slowNetwork()) {
    skipped?.();
    return;
  }
  const idle = () =>
    'requestIdleCallback' in window ? window.requestIdleCallback(() => fn(), { timeout: 1500 }) : setTimeout(fn, 200);
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
