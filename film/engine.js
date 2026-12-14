/*
  The engine: it loads the pictures, keeps the clock, and calls the scene.

  The page takes 2 query values.
    ?format=wide | tall   the picture size (wide is the default)
    ?t=4                  hold the picture at 4 seconds, for a still

  With no t the clock runs live and wraps at LOOP, which is what a recording
  captures. window.__seek(t) draws 1 exact frame, for frame-by-frame capture.
*/
import { LOOP, formats } from './config.js';
import { draw } from './scene.js';

const query = new URLSearchParams(location.search);
const format = formats[query.get('format') ?? 'wide'] ?? formats.wide;
const held = query.has('t') ? Number(query.get('t')) : null;

const load = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });

const canvas = document.querySelector('canvas');
canvas.width = format.w;
canvas.height = format.h;
const ctx = canvas.getContext('2d');

const [plate, figure, ...leafSprites] = await Promise.all([
  load('assets/plate.webp'),
  load('assets/figure.webp'),
  ...[1, 2, 3, 4, 5, 6].map((n) => load(`assets/leaf-${n}.webp`)),
]);
const assets = { plate, figure, leafSprites };

const frame = (t) => draw(ctx, ((t % LOOP) + LOOP) % LOOP, format, assets);

window.__seek = frame;

const start = performance.now();
// The film time now, in seconds. The recorder reads it to find where the loop starts.
window.__clock = () => (performance.now() - start) / 1000;

if (held !== null) {
  frame(held);
} else {
  const tick = (now) => {
    frame((now - start) / 1000);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// A capture script waits for this before it takes a picture.
window.__ready = true;
document.title = 'ready';
