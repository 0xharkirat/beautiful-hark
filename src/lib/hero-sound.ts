/**
 * Sound for the hero film: on while the pointer is over it, off when it leaves.
 *
 * Browsers only let a page play sound after the visitor has clicked, tapped or
 * pressed a key on it. A mouse moving over the film does not count, so on a
 * fresh visit hover alone can never be heard; unmuting without that click makes
 * Chrome pause the film instead. So:
 *
 * - After any click or key press on the page, hovering the film fades its sound
 *   in, and leaving fades it out.
 * - Clicking (or tapping) the film itself counts as that click, so it turns the
 *   sound on at once. Clicking again turns it off.
 * - Before that first click, hovering shows "Click for sound" as a tooltip.
 *
 * Every design calls this with the element the pointer is over and the video.
 * The film's own audio track is used, and only while the film is playing.
 */

let activated = false;
function hasActivation() {
  // userActivation is the browser's own answer. The flag is for browsers that
  // do not expose it yet.
  return activated || (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive === true;
}
if (typeof window !== 'undefined') {
  const mark = () => {
    activated = true;
  };
  window.addEventListener('pointerdown', mark, { capture: true, once: true });
  window.addEventListener('keydown', mark, { capture: true, once: true });
}

export interface HeroSoundOptions {
  /** Called whenever the sound turns on or off, to keep a button in step. */
  onChange?: (on: boolean) => void;
  /**
   * Whether a click on the film toggles its sound. Editorial's photo deck
   * uses a tap to move to the next photo, so there it is hover only.
   */
  click?: boolean;
}

export function heroSound(area: HTMLElement, video: HTMLVideoElement, { onChange, click = true }: HeroSoundOptions = {}) {
  if (area.dataset.soundBound) return;
  area.dataset.soundBound = '1';

  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let raf = 0;
  /**
   * True while the sound is on because of the pointer. Only then does leaving
   * turn it off, so a sound button pressed on purpose (Docs has one) is left
   * alone.
   */
  let byHover = false;

  const fade = (to: number, done?: () => void) => {
    cancelAnimationFrame(raf);
    const step = () => {
      const d = to - video.volume;
      if (Math.abs(d) < 0.02) {
        video.volume = to;
        done?.();
        return;
      }
      video.volume = Math.min(1, Math.max(0, video.volume + d * 0.18));
      raf = requestAnimationFrame(step);
    };
    step();
  };

  const on = () => {
    if (!hasActivation() || video.paused) return;
    if (video.muted) {
      video.volume = 0;
      video.muted = false;
    }
    fade(1);
    onChange?.(true);
  };
  const off = () => {
    fade(0, () => {
      video.muted = true;
      video.volume = 1;
    });
    onChange?.(false);
  };

  area.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || !hover.matches) return;
    if (hasActivation()) {
      area.removeAttribute('title');
      if (video.muted && !video.paused) {
        on();
        byHover = true;
      }
    } else {
      if (click) area.title = 'Click for sound';
    }
  });
  area.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (byHover) off();
    byHover = false;
  });
  area.addEventListener('click', (e) => {
    if (!click) return;
    // The film's own buttons (pause, sound) handle their own clicks.
    if ((e.target as Element).closest('button, a')) return;
    activated = true;
    area.removeAttribute('title');
    if (!video.muted && video.volume > 0.5) {
      // On: a click turns it off, until the pointer comes back.
      byHover = false;
      off();
    } else {
      // On a mouse, leaving turns it off again, as with hover. A finger has no
      // leave, so on touch it stays on until the next tap.
      byHover = hover.matches;
      requestAnimationFrame(on);
    }
  });
  // Pausing the film silences it; the next hover starts from muted.
  video.addEventListener('pause', () => {
    byHover = false;
    video.muted = true;
    onChange?.(false);
  });
}
