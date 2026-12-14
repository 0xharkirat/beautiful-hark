/**
 * Looks up the cover for a recommendation by its text. The covers and
 * src/lib/rec-covers.json are written by tools/recs-covers.mjs, keyed by the
 * item's visible text in lowercase.
 */
import type { ImageMetadata } from 'astro';
import covers from './rec-covers.json';

export interface RecCover {
  file: string;
  kind: 'film' | 'tv' | 'book' | 'video';
  w: number;
  h: number;
  color: string;
  href: string | null;
  title?: string;
  image: ImageMetadata;
}

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/recs/*.webp', { eager: true });
const byFile = new Map(Object.entries(files).map(([p, m]) => [p.split('/').pop() as string, m.default]));

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

export const keyOf = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase();

/** The visible text of rendered HTML, without screen-reader-only notes such as "(opens in a new tab)". */
export const keyOfHtml = (html: string) =>
  keyOf(
    decode(
      html
        .replace(/<span class="(?:ext-sr|sr-only)"[^>]*>[^<]*<\/span>/g, '')
        .replace(/<[^>]+>/g, ''),
    ),
  ).replace(/ ([,;.!?])/g, '$1'); // the external-link icon leaves a space before a comma

export function coverFor(key: string): RecCover | undefined {
  const c = (covers as Record<string, Omit<RecCover, 'image'>>)[key];
  const image = c && byFile.get(c.file);
  return c && image ? { ...c, image } : undefined;
}

export const sourceName = (href: string | null | undefined) =>
  href?.includes('imdb.com') ? 'IMDb' : href?.includes('openlibrary.org') ? 'Open Library' : href?.includes('youtube.com') ? 'YouTube' : 'the source';
