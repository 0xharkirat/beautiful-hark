/**
 * Structured data (JSON-LD) and the plain-text site summary for AI agents.
 *
 * Every fact here is on the site already: the about page, the footer, and the
 * home page. If one of them changes, change it here too.
 */

export const SITE_NAME = 'Tales of Hark';
export const SITE_TAGLINE = 'Code, words, and quiet poems.';

export const PROFILES = [
  'https://github.com/0xharkirat',
  'https://www.linkedin.com/in/talesofhark',
  'https://www.youtube.com/@TalesofHark',
  'https://x.com/TalesofHark',
  'https://www.instagram.com/talesofhark',
];

const abs = (path: string, site: URL) => new URL(path, site).toString();

export function personLd(site: URL) {
  return {
    '@type': 'Person',
    '@id': abs('/#hark', site),
    name: 'Hark Singh',
    alternateName: ['Harkirat Singh', 'Hark'],
    url: abs('/', site),
    image: abs('/uploads/hark-singh.webp', site),
    jobTitle: 'Software Engineer',
    worksFor: { '@type': 'Organization', name: 'SSW', url: 'https://www.ssw.com.au' },
    homeLocation: { '@type': 'Place', name: 'Newcastle, New South Wales, Australia' },
    birthPlace: { '@type': 'Place', name: 'Amritsar, Punjab, India' },
    knowsAbout: ['C#', '.NET', 'Azure', 'Playwright', 'Flutter', 'TinaCMS', 'Tabla', 'Punjabi poetry'],
    sameAs: PROFILES,
  };
}

export function websiteLd(site: URL) {
  return {
    '@type': 'WebSite',
    '@id': abs('/#site', site),
    name: SITE_NAME,
    description: SITE_TAGLINE,
    url: abs('/', site),
    inLanguage: 'en-AU',
    author: { '@id': abs('/#hark', site) },
    publisher: { '@id': abs('/#hark', site) },
  };
}

export function postLd(
  site: URL,
  post: { slug: string; title: string; description: string; date?: string | null; image?: string | null },
) {
  const url = abs(`/posts/${post.slug}`, site);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    ...(post.date ? { datePublished: new Date(post.date).toISOString() } : {}),
    image: abs(post.image ?? '/uploads/hark-singh.webp', site),
    inLanguage: 'en-AU',
    author: { '@id': abs('/#hark', site) },
    publisher: { '@id': abs('/#hark', site) },
    isPartOf: { '@id': abs('/#site', site) },
  };
}

/** A Tina rich-text value as 1 line of plain text. */
export function flatten(rich: unknown): string {
  const walk = (n: any): string =>
    !n ? '' : typeof n.text === 'string' ? n.text : (n.children ?? []).map(walk).join('');
  return walk(rich).replace(/\s+/g, ' ').trim();
}
