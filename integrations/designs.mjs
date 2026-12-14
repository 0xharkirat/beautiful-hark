// @ts-check
/**
 * Four designs, one build.
 *
 * Every page of every design pack in src/designs/<id>/pages is injected as a
 * route. The default design is built at the real URLs, the others under
 * /_d/<id>/. After the build, cookie routes are written into Vercel's
 * config.json ahead of the filesystem, so a visitor with `design=<id>` gets
 * that design's static file at the same URL. Visitors without the cookie
 * (and every crawler) hit plain static files and never touch a route.
 *
 * vercel.json rewrites would not work here: they run after the filesystem,
 * so they can never override a file that exists at the same path.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/designs.json'), 'utf8'));
/** @type {string[]} */
export const DESIGN_IDS = config.designs.map((/** @type {{ id: string }} */ d) => d.id);
export const DEFAULT_DESIGN = config.default;

/** @param {string} id */
function pagesOf(id) {
	const dir = path.join(root, 'src/designs', id, 'pages');
	/** @type {string[]} */
	const out = [];
	const walk = (/** @type {string} */ d) => {
		for (const e of fs.readdirSync(d, { withFileTypes: true })) {
			const p = path.join(d, e.name);
			if (e.isDirectory()) walk(p);
			else if (e.name.endsWith('.astro')) out.push(p);
		}
	};
	walk(dir);
	return out.map((file) => {
		let rel = path.relative(dir, file).replace(/\\/g, '/').replace(/\.astro$/, '');
		rel = rel.replace(/(^|\/)index$/, '');
		return { file, pattern: '/' + rel };
	});
}

/** Paths that are pages. Anything with a dot (assets, feeds) or under a
 *  build/system prefix is left alone. */
// A page path is one with no dot in it, or one that ends in a slash. The
// second half is for /tags/next.js/: a tag can have a dot, and without it that
// page ignored the reader's design. A file (/feed.xml, /x.webp) never ends in a
// slash, so it still falls through to the filesystem untouched.
const PAGE_PATH = '^/((?!_d/|_astro/|_vercel/|_image|_server-islands|admin|tina-island|uploads/|reels/)(?:[^.]*|.*/))$';

/** @returns {import('astro').AstroIntegration} */
export default function designs() {
	return {
		name: 'design-packs',
		hooks: {
			'astro:config:setup': ({ injectRoute }) => {
				for (const id of DESIGN_IDS) {
					const prefix = id === DEFAULT_DESIGN ? '' : `/_d/${id}`;
					for (const { file, pattern } of pagesOf(id)) {
						injectRoute({ pattern: (prefix + pattern).replace(/\/$/, '') || '/', entrypoint: file, prerender: true });
					}
				}
			},
			'astro:build:done': ({ logger }) => {
				const file = path.join(root, '.vercel/output/config.json');
				if (!fs.existsSync(file)) {
					logger.warn('No .vercel/output/config.json, so no design routes were written.');
					return;
				}
				const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
				const i = cfg.routes?.findIndex((/** @type {any} */ r) => r.handle === 'filesystem');
				// Fail loudly if the adapter's output shape ever changes, rather than
				// shipping a site where the switcher silently does nothing.
				if (i == null || i < 0) throw new Error('design-packs: no { handle: "filesystem" } in config.json');
				if (cfg.routes.some((/** @type {any} */ r) => r.__designs)) return;
				/** @type {any[]} */
				const routes = [];
				// ?design=<id> also sets the cookie, here at the edge, so the choice
				// sticks with JavaScript off: the no-JS design links (NoScript.astro)
				// are plain ?design= links. `continue` lets the routes below still
				// pick the file. With JavaScript on, the switcher sets the same cookie.
				for (const id of DESIGN_IDS) {
					routes.push({
						src: PAGE_PATH,
						has: [{ type: 'query', key: 'design', value: id }],
						headers: { 'Set-Cookie': `design=${id}; Max-Age=31536000; Path=/; SameSite=Lax; Secure` },
						continue: true,
						__designs: true,
					});
				}
				// ?design=<id> wins over the cookie, so a design can be linked to and
				// measured. The switcher script turns it into a cookie on load.
				for (const id of DESIGN_IDS) {
					routes.push({
						src: PAGE_PATH,
						has: [{ type: 'query', key: 'design', value: id }],
						dest: id === DEFAULT_DESIGN ? '/$1' : `/_d/${id}/$1`,
						__designs: true,
					});
				}
				for (const id of DESIGN_IDS) {
					if (id === DEFAULT_DESIGN) continue;
					routes.push({
						src: PAGE_PATH,
						has: [{ type: 'cookie', key: 'design', value: id }],
						missing: [{ type: 'query', key: 'design' }],
						dest: `/_d/${id}/$1`,
						__designs: true,
					});
				}
				cfg.routes.splice(i, 0, ...routes.map(({ __designs, ...r }) => r));

				// The 404 page follows the design too. The adapter ends the table with
				// a catch-all to /404.html, which is the default design's; put one per
				// design in front of it, query first, as above.
				const last = cfg.routes.findIndex((/** @type {any} */ r) => r.src === '^/.*$' && r.status === 404);
				if (last < 0) throw new Error('design-packs: no 404 catch-all in config.json');
				/** @type {any[]} */
				const notFound = [];
				for (const id of DESIGN_IDS) {
					if (id === DEFAULT_DESIGN) continue;
					const dest = `/_d/${id}/404/index.html`;
					notFound.push({ src: '^/.*$', has: [{ type: 'query', key: 'design', value: id }], dest, status: 404 });
					notFound.push({ src: '^/.*$', has: [{ type: 'cookie', key: 'design', value: id }], missing: [{ type: 'query', key: 'design' }], dest, status: 404 });
				}
				// A ?design= for the default design must beat a cookie for another one.
				notFound.unshift({ src: '^/.*$', has: [{ type: 'query', key: 'design', value: DEFAULT_DESIGN }], dest: '/404.html', status: 404 });
				cfg.routes.splice(last, 0, ...notFound);
				fs.writeFileSync(file, JSON.stringify(cfg, null, '\t'));
				logger.info(`Wrote ${routes.length} design routes before the filesystem.`);
			},
		},
	};
}
