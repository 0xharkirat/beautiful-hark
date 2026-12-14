/**
 * Bottom sheets, in the spirit of Vaul.
 *
 * Markup: <dialog class="sheet" id="x" data-sheet> with a [data-sheet-grip]
 * inside it, opened by any element with data-sheet-open="x" and closed by
 * any [data-sheet-close] inside it.
 *
 * The dialog does the hard parts (focus trap, Escape, the top layer, inert
 * page). This file adds what a dialog does not have:
 *
 * - an exit. A dialog that is closed vanishes, so closing first marks it
 *   [data-closing], lets the CSS transition carry it off the bottom, and
 *   only then calls close().
 * - dragging. The grip (and the sheet itself when it is scrolled to the top)
 *   follows the finger 1:1 downwards and resists upwards. Let go past a third
 *   of its height, or with a quick flick, and it closes; otherwise it springs
 *   back on the same drawer curve it opened on.
 * - the page lift. While open, html gets .sheet-open and the page behind
 *   scales back a little. While dragging, --sheet-p tracks how open it is, so
 *   the page comes forward as the sheet goes down.
 *
 * Sheets fire 'sheet:open' and 'sheet:close' on themselves, so a feature (the
 * tabla reel) can hang its own behaviour on them.
 */

const html = document.documentElement;

function close(d: HTMLDialogElement) {
  if (!d.open || d.hasAttribute('data-closing')) return;
  d.setAttribute('data-closing', '');
  d.removeAttribute('data-dragging');
  d.style.removeProperty('--drag');
  d.style.removeProperty('--drag-p');
  html.classList.remove('sheet-dragging');
  html.style.setProperty('--sheet-p', '0');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    d.close();
    d.removeAttribute('data-closing');
    html.classList.remove('sheet-open');
    html.style.removeProperty('--sheet-p');
    d.dispatchEvent(new CustomEvent('sheet:close'));
  };
  if (still) return finish();
  d.addEventListener('transitionend', (e) => e.target === d && finish(), { once: true });
  window.setTimeout(finish, 560);
}

function open(d: HTMLDialogElement, opener?: HTMLElement) {
  if (d.open) return;
  html.style.setProperty('--sheet-origin', `${window.scrollY}px`);
  html.style.setProperty('--sheet-p', '1');
  html.classList.add('sheet-open');
  d.dispatchEvent(new CustomEvent('sheet:before-open', { detail: { opener } }));
  d.showModal();
  d.dispatchEvent(new CustomEvent('sheet:open', { detail: { opener } }));
}

function wire(d: HTMLDialogElement) {
  if (d.dataset.wired) return;
  d.dataset.wired = '1';

  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    close(d);
  });
  // A click on the dialog box itself, outside its content, is the backdrop.
  d.addEventListener('click', (e) => {
    if (e.target === d) close(d);
    if ((e.target as HTMLElement).closest('[data-sheet-close]')) close(d);
  });

  let startY = 0;
  let startT = 0;
  let dy = 0;
  let id = -1;

  d.addEventListener('pointerdown', (e) => {
    const t = e.target as HTMLElement;
    const onGrip = !!t.closest('[data-sheet-grip]');
    // Only start a drag from the grip, or from plain content while the
    // sheet is scrolled to its top. Never from a control.
    if (!onGrip && (d.scrollTop > 0 || t.closest('button, a, input, video, [data-no-drag]'))) return;
    if (e.pointerType === 'mouse' && !onGrip) return;
    id = e.pointerId;
    startY = e.clientY;
    startT = performance.now();
    dy = 0;
  });
  d.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const raw = e.clientY - startY;
    if (!d.hasAttribute('data-dragging')) {
      if (Math.abs(raw) < 4) return;
      d.setPointerCapture(id);
      d.setAttribute('data-dragging', '');
      html.classList.add('sheet-dragging');
    }
    // Down follows the finger. Up gives a little and then stops, the way a
    // sheet already at full height should.
    dy = raw > 0 ? raw : -Math.sqrt(-raw) * 2;
    const h = d.getBoundingClientRect().height || 1;
    const p = Math.max(0, Math.min(1, dy / h));
    d.style.setProperty('--drag', `${dy}px`);
    d.style.setProperty('--drag-p', String(p));
    html.style.setProperty('--sheet-p', String(1 - p));
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    if (!d.hasAttribute('data-dragging')) return;
    const h = d.getBoundingClientRect().height || 1;
    const v = dy / Math.max(1, performance.now() - startT);
    d.removeAttribute('data-dragging');
    html.classList.remove('sheet-dragging');
    if (dy > h / 3 || v > 0.45) {
      close(d);
    } else {
      d.style.setProperty('--drag', '0px');
      d.style.setProperty('--drag-p', '0');
      html.style.setProperty('--sheet-p', '1');
    }
  };
  d.addEventListener('pointerup', end);
  d.addEventListener('pointercancel', end);
}

export function initSheets() {
  document.querySelectorAll<HTMLDialogElement>('dialog[data-sheet]').forEach(wire);
}

if (!(window as unknown as { __sheets?: boolean }).__sheets) {
  (window as unknown as { __sheets?: boolean }).__sheets = true;
  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-sheet-open]');
    if (!trigger) return;
    const d = document.getElementById(trigger.dataset.sheetOpen ?? '') as HTMLDialogElement | null;
    if (!d) return;
    e.preventDefault();
    wire(d);
    open(d, trigger);
  });
  // A navigation away while a sheet is open must not leave the page lifted.
  document.addEventListener('astro:before-swap', () => {
    html.classList.remove('sheet-open', 'sheet-dragging');
    html.style.removeProperty('--sheet-p');
  });
}
