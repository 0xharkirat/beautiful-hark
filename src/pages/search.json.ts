/**
 * The command menu's index, built once at build time. A few KB of JSON,
 * fetched the first time someone opens the menu and never before.
 */
import type { APIRoute } from 'astro';
import { getPage, listPoems, listPosts } from '../lib/data';
import { type RichNode, slugify, splitRecs } from '../lib/recs';

export interface SearchItem {
  /** Group: Pages, Posts, Poems, About, Recommendations, Tags. */
  g: string;
  t: string;
  h: string;
  /** Short hint shown on the right. */
  d?: string;
  /** Extra words to match on. */
  k?: string;
  /** Script, for Gurmukhi titles. */
  l?: string;
}

export const GET: APIRoute = async () => {
  const items: SearchItem[] = [
    { g: 'Pages', t: 'Home', h: '/', k: 'start index' },
    { g: 'Pages', t: 'About', h: '/about', k: 'story bio who amritsar newcastle ssw' },
    { g: 'Pages', t: 'Blog', h: '/posts', k: 'posts writing articles' },
    { g: 'Pages', t: 'Poems', h: '/poems', k: 'poetry punjabi hindi' },
    { g: 'Pages', t: 'Recommendations', h: '/recommendations', k: 'films books shows talks music clips' },
    { g: 'Pages', t: 'Tea with me', h: '/tea', k: 'coffee chat book meet call' },
    { g: 'Pages', t: 'Hawky the phoenix', h: '/hawky', k: 'bird easter egg' },
    { g: 'Pages', t: 'Tags', h: '/tags', k: 'topics' },
  ];

  const posts = await listPosts();
  for (const p of posts) {
    const tags = (p.tags ?? []).map((t) => t?.tag?.name).filter(Boolean).join(' ');
    items.push({
      g: 'Posts',
      t: p.title ?? p._sys.filename,
      h: `/posts/${p._sys.filename}`,
      d: p.date ? String(new Date(p.date).getFullYear()) : undefined,
      k: tags,
    });
  }

  const poems = await listPoems();
  for (const p of poems) {
    items.push({
      g: 'Poems',
      t: p.title ?? p._sys.filename,
      h: `/poems/${p._sys.filename}`,
      d: p.language ?? undefined,
      l: (p.language ?? '').toLowerCase() === 'punjabi' ? 'pa' : undefined,
    });
  }

  const about = (await getPage('about')).data?.page;
  const block = (about?.blocks ?? []).find((b) => b?.__typename === 'PageBlocksAbout');
  if (block && block.__typename === 'PageBlocksAbout') {
    for (const s of block.sections ?? []) {
      if (s?.title) items.push({ g: 'About', t: s.title, h: `/about#${slugify(s.title)}` });
    }
  }

  const recs = (await getPage('recommendations')).data?.page;
  const { sections } = splitRecs((recs as { body?: RichNode } | undefined)?.body);
  for (const s of sections) {
    for (const it of s.items) {
      // Long YouTube titles are trimmed at their first separator.
      const t = it.text.split(/ \| | - (?=\d)/)[0].trim();
      items.push({
        g: 'Recommendations',
        t: t.length > 90 ? `${t.slice(0, 88)}...` : t,
        h: `/recommendations?tab=${s.slug}&q=${encodeURIComponent(Array.from(t).slice(0, 40).join("").trim())}`,
        d: it.group ?? s.title,
      });
    }
  }

  const tags = new Set<string>();
  for (const p of posts) for (const t of p.tags ?? []) if (t?.tag?.name) tags.add(t.tag.name);
  for (const t of tags) items.push({ g: 'Tags', t: `#${t}`, h: `/tags/${t.toLowerCase().replace(/\s+/g, '-')}` });

  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
