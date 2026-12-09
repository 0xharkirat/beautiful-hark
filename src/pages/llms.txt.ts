/*
  /llms.txt, by the llmstxt.org format: an H1, a blockquote summary, then H2
  sections of links. It is the map of the site for an AI agent.
*/
import { listPoems, listPosts } from '../lib/data';
import { flatten, PROFILES, SITE_NAME } from '../lib/seo';

export async function GET(context: { site: URL | undefined }) {
  const site = (context.site ?? new URL('http://localhost:4321')).toString().replace(/\/$/, '');
  const [posts, poems] = await Promise.all([listPosts(), listPoems()]);
  const day = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 10) : '');

  const lines = [
    `# ${SITE_NAME}`,
    '',
    '> The personal site of Hark Singh (Harkirat Singh), a software engineer at SSW in Newcastle, Australia. He was born in Amritsar. He writes about software, writes poems in Punjabi and English, plays tabla, and makes videos.',
    '',
    'Hark works with C#, .NET, Azure, Playwright, and Flutter. The posts are first-hand notes on engineering. The poems are original work.',
    '',
    '## Pages',
    '',
    `- [About](${site}/about): Who Hark is, where he came from, and how he got to SSW`,
    `- [Writing](${site}/posts): All posts, newest first`,
    `- [Poems](${site}/poems): All poems`,
    `- [Recommendations](${site}/recommendations): Things Hark recommends`,
    `- [Tea](${site}/tea): Book a tea or a coffee with Hark, in Newcastle or online`,
    '',
    '## Posts',
    '',
    ...posts.map((p) => {
      const note = flatten((p as any).excerpt);
      const date = day(p.date);
      const tail = [date, note].filter(Boolean).join('. ');
      return `- [${p.title}](${site}/posts/${p._sys.filename})${tail ? `: ${tail}` : ''}`;
    }),
    '',
    '## Poems',
    '',
    ...poems.map((p) => `- [${p.title}](${site}/poems/${p._sys.filename}): ${p.language ?? 'Poem'}, ${day(p.date)}`),
    '',
    '## Optional',
    '',
    `- [Full text of all posts and poems](${site}/llms-full.txt)`,
    `- [RSS feed](${site}/feed.xml)`,
    `- [JSON feed](${site}/feed.json)`,
    `- [Sitemap](${site}/sitemap-index.xml)`,
    ...PROFILES.map((u) => `- [${new URL(u).hostname.replace('www.', '')}](${u})`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
