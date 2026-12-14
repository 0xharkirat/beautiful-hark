/**
 * Toasts, in the spirit of Sonner, in about 150 lines.
 *
 * toast({ title, description, action }) puts a card at the bottom of the
 * screen. Several stack: the newest is in front and older ones peek out above
 * it, each a little smaller. Hovering or focusing the stack fans it out. A
 * toast leaves on its own after a few seconds (the clock stops while the
 * stack is hovered or the tab is hidden), or by being swiped down.
 *
 * Alt+T moves focus into the newest toast (Sonner's shortcut), so an Undo is
 * reachable from the keyboard; a focused stack stops its clock. A toast with
 * an action stays a little longer than one without.
 *
 * Every position is a CSS variable on the element and every move is a CSS
 * transition on translate/scale/opacity, so a toast that is mid-animation when
 * the next one arrives just retargets from where it is. No keyframes, nothing
 * to restart.
 */

export interface ToastOptions {
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface Item {
  el: HTMLLIElement;
  remaining: number;
  started: number;
  timer: number | undefined;
  height: number;
}

const GAP = 10;
const PEEK = 10;
const VISIBLE = 3;
const check =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let root: HTMLElement | null = null;
let list: HTMLOListElement | null = null;
let items: Item[] = [];
let expanded = false;

function mount() {
  if (root && document.body.contains(root)) return;
  root = document.querySelector<HTMLElement>('[data-toaster]');
  if (!root) {
    root = document.createElement('section');
    root.className = 'toaster';
    root.dataset.toaster = '';
    root.setAttribute('aria-label', 'Notifications, Alt+T to focus');
    root.innerHTML = '<ol aria-live="polite" aria-atomic="false"></ol>';
    document.body.appendChild(root);
  }
  list = root.querySelector('ol');
  root.addEventListener('pointerenter', () => setExpanded(true));
  root.addEventListener('pointerleave', () => setExpanded(false));
  root.addEventListener('focusin', () => setExpanded(true));
  root.addEventListener('focusout', (e) => {
    if (!root?.contains(e.relatedTarget as Node | null)) setExpanded(false);
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? pauseAll() : resumeAll()));
}

let hotkey = false;
function bindHotkey() {
  if (hotkey) return;
  hotkey = true;
  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.code !== 'KeyT' || !items.length) return;
    const front = items[0].el;
    const target = front.querySelector<HTMLElement>('button') ?? front;
    e.preventDefault();
    target.focus();
  });
}

function setExpanded(on: boolean) {
  if (expanded === on) return;
  expanded = on;
  if (on) pauseAll();
  else resumeAll();
  layout();
}

/** Places every toast. Index 0 is the newest, in front. */
function layout() {
  if (!list || !root) return;
  const front = items[0]?.height ?? 0;
  let offset = 0;
  items.forEach((it, i) => {
    const el = it.el;
    if (expanded) {
      el.style.setProperty('--y', `${-offset}px`);
      el.style.setProperty('--s', '1');
      el.style.setProperty('--o', i < VISIBLE ? '1' : '0');
      el.style.height = `${it.height}px`;
      el.style.setProperty('--content-o', '1');
      offset += it.height + GAP;
    } else {
      el.style.setProperty('--y', `${-i * PEEK}px`);
      el.style.setProperty('--s', String(1 - i * 0.05));
      el.style.setProperty('--o', i < VISIBLE ? '1' : '0');
      // Toasts behind take the front one's height, so a tall one behind a
      // short one does not stick out of the stack.
      el.style.height = i === 0 ? `${it.height}px` : `${front}px`;
      el.style.setProperty('--content-o', '0');
    }
    el.toggleAttribute('data-behind', i > 0);
    el.style.zIndex = String(100 - i);
    el.setAttribute('aria-hidden', i >= VISIBLE ? 'true' : 'false');
  });
  const stack = expanded ? offset : front + Math.min(items.length - 1, VISIBLE - 1) * PEEK;
  list.style.setProperty('--stack-h', `${stack}px`);
}

function startTimer(it: Item) {
  clearTimeout(it.timer);
  it.started = Date.now();
  it.timer = window.setTimeout(() => dismiss(it.el), it.remaining);
}
function pauseAll() {
  for (const it of items) {
    clearTimeout(it.timer);
    it.remaining -= Date.now() - it.started;
  }
}
function resumeAll() {
  if (expanded || document.hidden) return;
  for (const it of items) startTimer(it);
}

export function dismiss(el: HTMLElement) {
  const i = items.findIndex((it) => it.el === el);
  if (i === -1) return;
  clearTimeout(items[i].timer);
  items.splice(i, 1);
  el.setAttribute('data-removed', '');
  el.style.pointerEvents = 'none';
  const gone = () => el.remove();
  el.addEventListener('transitionend', gone, { once: true });
  window.setTimeout(gone, 400);
  if (!items.length) expanded = false;
  layout();
}

/** Drag a toast down to throw it away. Up is resisted. */
function swipeable(el: HTMLLIElement) {
  let startY = 0;
  let startT = 0;
  let dy = 0;
  let id = -1;
  el.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button')) return;
    id = e.pointerId;
    startY = e.clientY;
    startT = performance.now();
    dy = 0;
    el.setPointerCapture(id);
    el.setAttribute('data-swiping', '');
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const raw = e.clientY - startY;
    dy = raw > 0 ? raw : raw / (1 - raw / 30) / 4;
    el.style.setProperty('--swipe', `${dy}px`);
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    el.removeAttribute('data-swiping');
    const v = dy / Math.max(1, performance.now() - startT);
    if (dy > 40 || v > 0.3) dismiss(el);
    else el.style.setProperty('--swipe', '0px');
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

export function toast(opts: ToastOptions) {
  mount();
  bindHotkey();
  if (!list) return;
  const el = document.createElement('li');
  el.className = 'toast';
  // No role="status" here: the list is already the live region, and a live
  // region inside a live region is read out twice.
  el.tabIndex = -1;

  const ico = document.createElement('span');
  ico.className = 'ico';
  ico.innerHTML = check;
  const msg = document.createElement('div');
  msg.className = 'msg';
  const b = document.createElement('b');
  b.textContent = opts.title;
  msg.appendChild(b);
  if (opts.description) {
    const d = document.createElement('span');
    d.textContent = opts.description;
    msg.appendChild(d);
  }
  el.append(ico, msg);
  if (opts.action) {
    const { label, onClick } = opts.action;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'act';
    btn.setAttribute('aria-keyshortcuts', 'Alt+T');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      onClick();
      dismiss(el);
    });
    el.appendChild(btn);
  }

  list.appendChild(el);
  const it: Item = {
    el,
    remaining: opts.duration ?? (opts.action ? 6000 : 4000),
    started: Date.now(),
    timer: undefined,
    height: el.getBoundingClientRect().height,
  };
  items.unshift(it);
  // Never more than a handful in the DOM; the oldest goes quietly.
  if (items.length > VISIBLE + 2) dismiss(items[items.length - 1].el);
  swipeable(el);
  layout();
  if (!expanded && !document.hidden) startTimer(it);
  return el;
}
