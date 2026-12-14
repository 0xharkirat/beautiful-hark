/**
 * Runs `fn` once the page has finished loading and the browser is idle.
 *
 * For the hero films. A video with `autoplay` starts downloading at once,
 * and a megabyte of film competes with the fonts and the poster for the
 * first paint, which is what a phone on a slow connection waits on. So the
 * films load with preload="none" and only start here, after everything the
 * first screen needs has arrived. The poster shows until then.
 */
export function afterLoad(fn: () => void) {
  const idle = () =>
    'requestIdleCallback' in window ? window.requestIdleCallback(() => fn(), { timeout: 1500 }) : setTimeout(fn, 200);
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
