/*
  Save 1 frame of the film as a PNG, in both sizes.

    node film/still.mjs          the frame at 4 seconds
    node film/still.mjs 7.5      the frame at 7.5 seconds

  The files go to film/out/still-wide.png and film/out/still-tall.png.
  It uses the Chrome on this computer. Set CHROME_PATH to use another one.
*/
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formats } from './config.js';
import { serve } from './serve.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const chrome =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const t = Number(process.argv[2] ?? 4);
const port = 4333;

const shoot = (name, format) =>
  new Promise((resolve, reject) => {
    const out = join(root, 'out', `still-${name}.png`);
    const proc = spawn(
      chrome,
      [
        '--headless=new',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--window-size=${format.w},${format.h}`,
        '--virtual-time-budget=4000',
        `--screenshot=${out}`,
        `http://127.0.0.1:${port}/?format=${name}&t=${t}`,
      ],
      { stdio: 'ignore' },
    );
    proc.once('error', reject);
    proc.once('exit', (code) => (code === 0 ? resolve(out) : reject(new Error(`Chrome exited with ${code}`))));
  });

await mkdir(join(root, 'out'), { recursive: true });
const server = await serve(port);
try {
  for (const [name, format] of Object.entries(formats)) {
    console.log(await shoot(name, format));
  }
} finally {
  server.close();
}
