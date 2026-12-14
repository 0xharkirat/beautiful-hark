/*
  /llms-full.txt: the words of every post and poem in 1 plain-text file, for an
  AI agent that wants the content without the page chrome.
*/
import { listPoems, listPosts } from '../lib/data';
import { SITE_NAME } from '../lib/seo';

// The post source, as written. The Markdown is already the plain-text form.
const sources = import.meta.glob<string>('../content/posts/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const bodyOf = (slug: string) => {
  const raw = sources[`../content/posts/${slug}.mdx`] ?? '';
  return raw.replace(/^---[\s\S]*?---\s*/, '').trim();
};

export async function GET(context: { site: URL | undefined }) {
  const site = (context.site ?? new URL('http://localhost:4321')).toString().replace(/\/$/, '');
  const [posts, poems] = await Promise.all([listPosts(), listPoems()]);
  const day = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 10) : '');

  const out: string[] = [
    `# ${SITE_NAME}: full text`,
    '',
    '> Every post and poem by Hark Singh, a software engineer at SSW in Newcastle, Australia.',
    '',
  ];

  for (const p of posts) {
    out.push(`## ${p.title}`, '', `URL: ${site}/posts/${p._sys.filename}`, `Date: ${day(p.date)}`, '', bodyOf(p._sys.filename), '', '---', '');
  }

  for (const p of poems) {
    out.push(`## ${p.title}`, '', `URL: ${site}/poems/${p._sys.filename}`, `Language: ${p.language ?? ''}`, `Date: ${day(p.date)}`, '');
    if ((p as any).description) out.push(String((p as any).description).trim(), '');
    for (const line of (p as any).lines ?? []) {
      if (!line?.text) { out.push(''); continue; }
      out.push(line.translation ? `${line.text} (${line.translation})` : line.text);
    }
    out.push('', '---', '');
  }

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
