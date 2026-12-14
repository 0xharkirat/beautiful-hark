/*
  Serve a production build the way Vercel does, on this computer only.

    CI=true pnpm build:local
    node tools/serve.mjs          http://127.0.0.1:4322
    node tools/serve.mjs 4400     another port

  Why not `python3 -m http.server`: it sends files uncompressed and knows
  nothing about the design routes. Lighthouse then reads several points low
  (Vercel sends Brotli), and every design but the default is unreachable.

  What it copies from Vercel:
  - The route table in .vercel/output/config.json, in order: redirects,
    `has` / `missing` on cookies and query strings, headers with `continue`,
    `handle: filesystem`, and the 404 catch-alls. So the design cookie,
    ?design= links and the per-design 404 page behave as they do in
    production.
  - Clean URLs: /about serves about/index.html or about.html.
  - Brotli, then gzip, for text types, picked from Accept-Encoding, with
    `Vary: Accept-Encoding`. Images, fonts and video are sent as they are,
    like Vercel.

  It reads files from .vercel/output/static. No dependencies.
*/
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constants, createBrotliCompress, createGzip } from 'node:zlib';

const repo = fileURLToPath(new URL('..', import.meta.url));
const out = join(repo, '.vercel/output');
const root = join(out, 'static');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
};
const compressible = /^(text\/|application\/(json|xml|manifest\+json|javascript)|image\/svg\+xml)/;

/** @param {string} header */
function cookies(header) {
  /** @type {Record<string, string>} */
  const jar = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) jar[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return jar;
}

/** Does a `has` / `missing` condition hold for this request? */
function holds(/** @type {any} */ c, /** @type {URL} */ url, /** @type {Record<string, string>} */ jar, /** @type {import('node:http').IncomingMessage} */ req) {
  /** @type {string | null | undefined} */
  let v;
  if (c.type === 'cookie') v = jar[c.key];
  else if (c.type === 'query') v = url.searchParams.get(c.key);
  else if (c.type === 'header') v = /** @type {string | undefined} */ (req.headers[c.key.toLowerCase()]);
  else if (c.type === 'host') v = req.headers.host;
  if (v == null) return false;
  if (c.value == null) return true;
  return typeof c.value === 'string' ? new RegExp(`^(?:${c.value})$`).test(v) : false;
}

/** A path inside the static folder that exists as a file, trying clean URLs. */
function fileFor(/** @type {string} */ p) {
  const clean = normalize(join(root, decodeURIComponent(p)));
  if (clean !== root && !clean.startsWith(root + sep)) return null;
  for (const f of [clean, join(clean, 'index.html'), `${clean}.html`]) {
    if (existsSync(f) && statSync(f).isFile()) return f;
  }
  return null;
}

function routes() {
  const file = join(out, 'config.json');
  if (!existsSync(file)) throw new Error('No .vercel/output/config.json. Run `CI=true pnpm build:local` first.');
  return JSON.parse(readFileSync(file, 'utf8')).routes ?? [];
}

/**
 * Walk the route table once. Returns the file to send, the status, and any
 * headers the routes added. Only the parts this site uses are implemented.
 */
function resolve(/** @type {import('node:http').IncomingMessage} */ req, /** @type {any[]} */ table) {
  const url = new URL(req.url ?? '/', 'http://x');
  const jar = cookies(req.headers.cookie ?? '');
  /** @type {Record<string, string>} */
  const headers = {};
  let path = url.pathname;
  let phase = 'before';
  for (const r of table) {
    if (r.handle) {
      if (r.handle === 'filesystem') {
        const f = fileFor(path);
        if (f) return { file: f, status: 200, headers, path };
        phase = 'after';
      }
      continue;
    }
    const m = new RegExp(r.src).exec(path);
    if (!m) continue;
    if (r.has && !r.has.every((/** @type {any} */ c) => holds(c, url, jar, req))) continue;
    if (r.missing?.some((/** @type {any} */ c) => holds(c, url, jar, req))) continue;
    if (r.headers) {
      for (const [k, v] of Object.entries(r.headers)) {
        // $1 style captures, as Vercel does in header values.
        const value = String(v).replace(/\$(\d+)/g, (_, n) => m[Number(n)] ?? '');
        if (k.toLowerCase() === 'set-cookie' && headers[k]) headers[k] += `\n${value}`;
        else headers[k] = value;
      }
    }
    if (r.status && r.status >= 300 && r.status < 400) return { redirect: headers.Location ?? headers.location, status: r.status, headers };
    if (r.dest) {
      if (r.dest.startsWith('_render') || r.dest === '_render') return { file: null, status: 404, headers, path };
      path = r.dest.replace(/\$(\d+)/g, (_, n) => m[Number(n)] ?? '');
      if (!path.startsWith('/')) path = `/${path}`;
      if (r.status) {
        const f = fileFor(path);
        return { file: f, status: r.status, headers, path };
      }
    }
    if (r.continue) continue;
    if (r.dest) {
      const f = fileFor(path);
      if (f) return { file: f, status: 200, headers, path };
      if (phase === 'before') continue;
    }
  }
  return { file: fileFor(path), status: 404, headers, path };
}

export function serve(port = 4322) {
  const table = routes();
  const server = createServer((req, res) => {
    const r = resolve(req, table);
    for (const [k, v] of Object.entries(r.headers)) res.setHeader(k, k.toLowerCase() === 'set-cookie' ? v.split('\n') : v);
    if ('redirect' in r) {
      res.writeHead(r.status, { location: r.redirect }).end();
      return;
    }
    if (!r.file) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
      return;
    }
    const type = types[/** @type {keyof typeof types} */ (extname(r.file).toLowerCase())] ?? 'application/octet-stream';
    res.setHeader('content-type', type);
    if (!res.hasHeader('cache-control')) res.setHeader('cache-control', 'public, max-age=0, must-revalidate');
    const accept = String(req.headers['accept-encoding'] ?? '');
    /** @type {import('node:stream').Transform | null} */
    let enc = null;
    if (compressible.test(type)) {
      res.setHeader('vary', 'Accept-Encoding');
      if (/\bbr\b/.test(accept)) {
        enc = createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } });
        res.setHeader('content-encoding', 'br');
      } else if (/\bgzip\b/.test(accept)) {
        enc = createGzip();
        res.setHeader('content-encoding', 'gzip');
      }
    }
    if (!enc) res.setHeader('content-length', statSync(r.file).size);
    res.writeHead(r.status);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const body = createReadStream(r.file);
    (enc ? body.pipe(enc) : body).pipe(res);
  });
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => ok(server));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4322);
  await serve(port);
  console.log(`Serving .vercel/output/static like Vercel: http://127.0.0.1:${port}`);
}
