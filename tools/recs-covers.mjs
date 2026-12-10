// @ts-check
/**
 * Fetches a cover for every item on the recommendations page, once, and
 * commits it. The site never calls these services at build time or in the
 * browser: covers are plain files in src/assets/recs, so Astro can resize
 * them to AVIF/WebP like any other image, and visitors make no third-party
 * requests.
 *
 *   node tools/recs-covers.mjs          fetch what is missing
 *   node tools/recs-covers.mjs --force  fetch everything again
 *
 * Sources, all keyless:
 *   films, shows  Wikipedia's page summary image (the poster), linked to
 *                 IMDb through Wikidata when it has the id, else Wikipedia
 *   books         Open Library, by title and author
 *   videos        YouTube's own thumbnail for the video id in the link
 *
 * Which Wikipedia page a film maps to lives in tools/recs-covers.json, so a
 * grouped item ("The Equalizer 1, 2 and 3") or an ambiguous title ("Heat")
 * picks the right one. A new item with no entry is tried as "<title> (film)"
 * and then "<title>". Anything still unmatched just has no cover, and the
 * page shows it as text.
 *
 * Posters and covers are copyrighted. Small thumbnails that link to the work
 * on a personal, non-commercial list is common practice, not a licence.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const MDX = path.join(root, 'src/content/pages/recommendations.mdx');
const OUT = path.join(root, 'src/assets/recs');
const MANIFEST = path.join(root, 'src/lib/rec-covers.json');
const MAP = JSON.parse(fs.readFileSync(path.join(root, 'tools/recs-covers.json'), 'utf8'));
const FORCE = process.argv.includes('--force');
const UA = 'recs-covers/1.0 (static site build script)';

/** The same text the browser sees in the rendered <li>, lowercased. */
export const keyOf = (s) =>
	s
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/(?<!\\)[*_`]/g, '')
		.replace(/\\(.)/g, '$1')
		.replace(/\s+/g, ' ')
		.trim()
		.toLowerCase();

const slugOf = (s) =>
	keyOf(s)
		.normalize('NFKD')
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60);

function parse() {
	const items = [];
	let section = '';
	let group = '';
	for (const line of fs.readFileSync(MDX, 'utf8').split('\n')) {
		if (line.startsWith('## ')) { section = line.slice(3).trim(); group = ''; continue; }
		if (line.startsWith('### ')) { group = line.slice(4).trim(); continue; }
		if (!/^\s*[*-] /.test(line) || !section) continue;
		const raw = line.replace(/^\s*[*-] /, '');
		const url = raw.match(/\]\(([^)]+)\)/)?.[1]?.replace(/\\/g, '');
		items.push({ raw, key: keyOf(raw), url, section, group });
	}
	return items;
}

const kindOf = (it) => {
	const yt = it.url && youtubeId(it.url);
	if (yt) return 'video';
	if (/^films?$/i.test(it.section)) return 'film';
	if (/^shows?$/i.test(it.section)) return 'tv';
	if (/^books?$/i.test(it.section)) return 'book';
	return null;
};

function youtubeId(url) {
	try {
		const u = new URL(url);
		if (u.hostname === 'youtu.be') return u.pathname.slice(1);
		if (!u.hostname.endsWith('youtube.com')) return null;
		if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2];
		return u.searchParams.get('v');
	} catch {
		return null;
	}
}

async function get(url, type = 'json') {
	for (let i = 0; i < 3; i++) {
		const r = await fetch(url, { headers: { 'user-agent': UA, accept: type === 'json' ? 'application/json' : '*/*' } });
		if (r.ok) return type === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
		if (r.status === 404) return null;
		await new Promise((ok) => setTimeout(ok, 800 * (i + 1)));
	}
	return null;
}

/** First line of text before any comma: "The Dark Knight trilogy" stays, "Avatar: ..., the original" loses the tail. */
const titleOf = (it) => keyOf(it.raw.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')).split(',')[0];

async function wiki(it, kind) {
	const mapped = MAP.wikipedia[it.key];
	if (mapped === null) return null; // explicitly no cover
	const base = it.raw.replace(/[*\\]/g, '').split(',')[0].trim();
	const tries = mapped ? [mapped].flat() : kind === 'tv' ? [`${base} (TV series)`, base] : [`${base} (film)`, base];
	for (const t of tries) {
		const s = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, '_'))}`);
		if (s && s.type !== 'disambiguation' && !s.originalimage?.source && s.wikibase_item) {
			// No lead image on the article (often a non-free logo it will not
			// serve). Wikidata may still point at a free image or logo on Commons.
			const wd = await get(`https://www.wikidata.org/wiki/Special:EntityData/${s.wikibase_item}.json`);
			const claims = wd?.entities?.[s.wikibase_item]?.claims ?? {};
			const name = (claims.P3383 ?? claims.P18 ?? claims.P154)?.[0]?.mainsnak?.datavalue?.value;
			if (name) {
				const src = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=500`;
				s.originalimage = { source: src };
				s.thumbnail = { source: src };
			}
		}
		if (!s || s.type === 'disambiguation' || !s.originalimage?.source) {
			console.log(`    ${t}: ${!s ? 'no page' : s.type === 'disambiguation' ? 'disambiguation' : 'no image'}`);
			continue;
		}
		if (!mapped && !/film|series|show|sitcom|miniseries|documentary/i.test(s.description ?? '')) continue;
		let href = s.content_urls?.desktop?.page;
		if (s.wikibase_item) {
			const wd = await get(`https://www.wikidata.org/wiki/Special:EntityData/${s.wikibase_item}.json`);
			const imdb = wd?.entities?.[s.wikibase_item]?.claims?.P345?.[0]?.mainsnak?.datavalue?.value;
			if (imdb) href = `https://www.imdb.com/title/${imdb}/`;
		}
		const src = s.thumbnail?.source?.replace(/\/\d+px-/, '/500px-') ?? s.originalimage.source;
		return { img: (await get(src, 'buf')) ?? (await get(s.originalimage.source, 'buf')), href, title: s.title.replace(/ \(.*\)$/, '') };
	}
	return null;
}

async function book(it) {
	const m = it.raw.match(/^\*((?:\\\*|[^*])+)\*,\s*(.+)$/);
	const title = (m?.[1] ?? titleOf(it)).replace(/\\/g, '');
	const author = m?.[2]?.trim();
	const q = new URLSearchParams({ title, limit: '5', fields: 'key,title,cover_i,author_name' });
	if (author) q.set('author', author);
	const r = await get(`https://openlibrary.org/search.json?${q}`);
	const doc = r?.docs?.find((d) => d.cover_i);
	if (!doc) return null;
	return {
		img: await get(`https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`, 'buf'),
		href: `https://openlibrary.org${doc.key}`,
		title,
	};
}

async function video(it) {
	const id = youtubeId(it.url);
	for (const size of ['maxresdefault', 'hqdefault', 'mqdefault', 'hq720', '0']) {
		const img = await get(`https://i.ytimg.com/vi/${id}/${size}.jpg`, 'buf');
		if (img) return { img, href: it.url, crop: true };
	}
	return null;
}

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
fs.mkdirSync(OUT, { recursive: true });
const items = parse();
if (process.argv.includes('--list')) {
	for (const it of items) console.log((kindOf(it) ?? '-').padEnd(6), JSON.stringify(it.key).slice(0, 90));
	process.exit(0);
}
const next = {};
let fetched = 0;
let missing = 0;

for (const it of items) {
	const kind = kindOf(it);
	if (!kind) continue;
	const slug = slugOf(it.raw);
	const file = `${slug}.webp`;
	if (!FORCE && manifest[it.key] && fs.existsSync(path.join(OUT, manifest[it.key].file))) {
		next[it.key] = manifest[it.key];
		continue;
	}
	const hit = kind === 'book' ? await book(it) : kind === 'video' ? await video(it) : await wiki(it, kind);
	if (!hit?.img) {
		missing++;
		console.log(`  no cover  ${it.raw.slice(0, 70)}`);
		continue;
	}
	let img = sharp(hit.img).rotate();
	const meta = await img.metadata();
	if (hit.crop && meta.width && meta.height) {
		// YouTube's hqdefault is 4:3 with black bars. Keep the 16:9 middle.
		const h = Math.round((meta.width * 9) / 16);
		if (h < meta.height) img = img.extract({ left: 0, top: Math.round((meta.height - h) / 2), width: meta.width, height: h });
	}
	img = img.resize({ width: kind === 'video' ? 640 : 400, withoutEnlargement: true }).webp({ quality: 80 });
	const { data, info } = await img.toBuffer({ resolveWithObject: true });
	fs.writeFileSync(path.join(OUT, file), data);
	const { dominant } = await sharp(data).stats();
	next[it.key] = {
		file,
		kind,
		w: info.width,
		h: info.height,
		color: `rgb(${dominant.r} ${dominant.g} ${dominant.b})`,
		href: hit.href ?? it.url ?? null,
		...(hit.title ? { title: hit.title } : {}),
	};
	fetched++;
	console.log(`  ${kind.padEnd(5)} ${it.raw.slice(0, 70)}`);
}

// Drop covers for items that are no longer on the page.
const keep = new Set(Object.values(next).map((v) => v.file));
for (const f of fs.readdirSync(OUT)) if (!keep.has(f)) fs.unlinkSync(path.join(OUT, f));

fs.writeFileSync(MANIFEST, `${JSON.stringify(next, null, '\t')}\n`);
console.log(`\n${fetched} fetched, ${Object.keys(next).length} total, ${missing} without a cover`);
