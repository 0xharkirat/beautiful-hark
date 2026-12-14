/*
  Every crawler may read the site, search engines and AI agents the same.
  The AI crawlers are named so the answer is on record, not left to a default.
  /dating is unlisted and /admin is the CMS, so both stay out.
*/
const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'CCBot',
  'Bytespider',
  'meta-externalagent',
];

const RULES = ['Allow: /', 'Disallow: /dating', 'Disallow: /admin'];

export async function GET(context: { site: URL | undefined }) {
  const site = (context.site ?? new URL('http://localhost:4321')).toString().replace(/\/$/, '');
  const group = (agents: string[]) => [...agents.map((a) => `User-agent: ${a}`), ...RULES].join('\n');
  const body = [
    group(['*']),
    group(AI_AGENTS),
    `Sitemap: ${site}/sitemap-index.xml`,
    `# A summary for AI agents: ${site}/llms.txt`,
  ].join('\n\n');
  return new Response(`${body}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
