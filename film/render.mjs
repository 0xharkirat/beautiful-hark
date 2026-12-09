/*
  Render the hero film: 1 loop, in both sizes, as WebM.

    node film/render.mjs            both sizes
    node film/render.mjs wide       1 size
    node film/render.mjs sound      only a new sound on the videos that exist

  The files go to film/out/hero-wide.webm and film/out/hero-tall.webm.

  How it works. Chrome plays the film page live and records the tab itself,
  with the DevTools command Page.startScreenRecording (Chrome 153 or later).
  The recording is longer than 1 loop. ffmpeg then cuts exactly 1 loop from
  it, from the moment the film clock is at 0, and writes it at a fixed frame
  rate.

  The recording part follows chrome-capture by Paul Irish (Apache-2.0,
  https://github.com/paulirish/chrome-capture), written out here so the film
  has no dependencies.

  It needs the Chrome and the ffmpeg on this computer. Set CHROME_PATH to use
  another Chrome.
*/
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FPS, LOOP, formats } from './config.js';
import { serve } from './serve.mjs';
import { writeSound } from './sound.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'out');
const chromePath =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 4334;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A DevTools connection: send a command, get its result. */
async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', () => reject(new Error(`No connection to ${url}`)), { once: true });
  });
  let next = 1;
  const open = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data));
    const entry = open.get(message.id);
    if (!entry) return;
    open.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message));
    else entry.resolve(message.result);
  });
  return {
    send(method, params = {}) {
      const id = next++;
      return new Promise((resolve, reject) => {
        open.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close: () => socket.close(),
  };
}

/** Start a headless Chrome with its own empty profile, on the film page. */
async function launch(url, format) {
  const profile = await mkdtemp(join(tmpdir(), 'hero-film-'));
  const proc = spawn(
    chromePath,
    [
      '--headless=new',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--enable-gpu-rasterization',
      '--hide-scrollbars',
      `--user-data-dir=${profile}`,
      `--window-size=${format.w},${format.h}`,
      '--remote-debugging-port=0',
      url,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const close = async () => {
    proc.kill('SIGTERM');
    await new Promise((resolve) => (proc.exitCode === null ? proc.once('exit', resolve) : resolve()));
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  try {
    const browserUrl = await new Promise((resolve, reject) => {
      let text = '';
      proc.stderr.on('data', (chunk) => {
        const match = /DevTools listening on (ws:\/\/\S+)/.exec((text += chunk));
        if (match) resolve(match[1]);
      });
      proc.once('error', reject);
      proc.once('exit', (code) => reject(new Error(`Chrome stopped early (${code})`)));
    });
    const browser = await connect(browserUrl);
    let pageUrl;
    for (let i = 0; i < 100 && !pageUrl; i++) {
      const { targetInfos } = await browser.send('Target.getTargets');
      const page = targetInfos.find((target) => target.type === 'page');
      if (page) pageUrl = new URL(`/devtools/page/${page.targetId}`, browserUrl).toString();
      else await wait(50);
    }
    browser.close();
    if (!pageUrl) throw new Error('Chrome opened no page');
    return { page: await connect(pageUrl), close };
  } catch (error) {
    await close();
    throw error;
  }
}

const run = (command, args) =>
  new Promise((resolve, reject) => {
    const proc = spawn(command, args, { stdio: ['ignore', 'ignore', 'inherit'] });
    proc.once('error', reject);
    proc.once('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))));
  });

async function render(name, format, wav) {
  const raw = join(out, `raw-${name}.mp4`);
  const final = join(out, `hero-${name}.webm`);
  const chrome = await launch(`http://127.0.0.1:${port}/?format=${name}`, format);
  let clock;
  try {
    const { page } = chrome;
    await page.send('Emulation.setDeviceMetricsOverride', {
      width: format.w,
      height: format.h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const evaluate = async (expression) =>
      (await page.send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    for (let i = 0; i < 100 && !(await evaluate('window.__ready === true')); i++) await wait(100);
    await wait(1000); // let the page settle before the recording starts

    await page.send('Page.startScreenRecording', {
      frameRate: 60,
      maxWidth: format.w,
      maxHeight: format.h,
      captureArea: 'target',
      audio: false,
    });
    // The film clock at the start of the recording, in seconds.
    clock = await evaluate('window.__clock()');
    // Up to 1 loop to reach clock 0, then 1 loop, then a margin.
    await wait((LOOP * 2 + 1.5) * 1000);

    const { stream: handle } = await page.send('Page.stopScreenRecording');
    const chunks = [];
    for (;;) {
      const { data, base64Encoded, eof } = await page.send('IO.read', { handle });
      if (data) chunks.push(Buffer.from(data, base64Encoded ? 'base64' : 'utf8'));
      if (eof) break;
    }
    await page.send('IO.close', { handle });
    page.close();
    await writeFile(raw, Buffer.concat(chunks));
  } finally {
    await chrome.close();
  }

  // Cut from the moment the film clock is at 0, for exactly 1 loop.
  const from = (LOOP - (clock % LOOP)) % LOOP;
  await run('taskpolicy', [
    '-b', 'ffmpeg', '-v', 'error', '-y',
    '-ss', from.toFixed(3), '-i', raw,
    '-i', wav,
    '-map', '0:v:0', '-map', '1:a:0',
    '-frames:v', String(LOOP * FPS),
    '-vf', `fps=${FPS},scale=${format.w}:${format.h}`,
    '-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', '0',
    '-row-mt', '1', '-threads', '4', '-pix_fmt', 'yuv420p',
    '-c:a', 'libopus', '-b:a', '96k', '-t', String(LOOP),
    final,
  ]);
  console.log(`${final}  (cut from ${from.toFixed(2)} s of the recording)`);
}

await mkdir(out, { recursive: true });
const only = process.argv[2];
const wav = await writeSound(join(out, 'hero.wav'));
// The sound alone, as FLAC. A browser leaves a short gap when a video with
// sound starts its loop again. The site plays this file with Web Audio, which
// loops with no gap. FLAC keeps each sample, so the file is exactly 1 loop.
await run('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-c:a', 'flac', '-compression_level', '12', join(out, 'hero-sound.flac')]);

// `node film/render.mjs sound`: put a new sound on the videos that exist. It
// does not record the picture again, so it takes a few seconds.
if (only === 'sound') {
  for (const name of Object.keys(formats)) {
    const final = join(out, `hero-${name}.webm`);
    const next = join(out, `hero-${name}.next.webm`);
    await run('ffmpeg', [
      '-v', 'error', '-y', '-i', final, '-i', wav,
      '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
      '-c:a', 'libopus', '-b:a', '96k', '-t', String(LOOP),
      next,
    ]);
    await rename(next, final);
    console.log(final);
  }
  process.exit(0);
}

const server = await serve(port);
try {
  for (const [name, format] of Object.entries(formats)) {
    if (!only || only === name) await render(name, format, wav);
  }
} finally {
  server.close();
}
