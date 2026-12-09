/**
 * Plain text out of Tina rich text, for excerpts and reading times.
 */

// biome-ignore lint/suspicious/noExplicitAny: Tina's rich-text tree is untyped here.
type Node = any;

export function plain(rich: Node): string {
  if (!rich) return '';
  if (typeof rich.text === 'string') return rich.text;
  return (rich.children ?? []).map(plain).join(' ').replace(/\s+/g, ' ').trim();
}

/** Minutes to read, at 230 words a minute, never less than 1. */
export function minutes(rich: Node): number {
  const words = plain(rich).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}
