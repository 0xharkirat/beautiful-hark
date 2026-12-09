/**
 * Reads a rich-text body that holds a list of recommendations and splits it
 * into its parts: the intro above the first h2, then one section per h2.
 *
 * Shared by the tabbed page (Recommendations.astro) and the command menu's
 * search index, so the two always agree on what the categories are.
 */

// Tina's rich-text AST is loosely typed. These are the only fields read here.
export interface RichNode {
  type?: string;
  name?: string;
  text?: string;
  url?: string;
  children?: RichNode[];
  [key: string]: unknown;
}

export const textOf = (node: RichNode | null | undefined): string =>
  node ? (node.text ?? (node.children ?? []).map(textOf).join('')) : '';

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

export interface RecItem {
  text: string;
  url?: string;
  /** The h3 inside the section the item sits under, if any. */
  group?: string;
}

export interface RecSection {
  title: string;
  slug: string;
  nodes: RichNode[];
  items: RecItem[];
}

const firstLink = (node: RichNode): string | undefined => {
  if (node.type === 'a' && node.url) return node.url;
  for (const c of node.children ?? []) {
    const u = firstLink(c);
    if (u) return u;
  }
  return undefined;
};

export function hasChecklist(body: RichNode | null | undefined) {
  return (body?.children ?? []).some((n) => n.name === 'Checklist');
}

export function splitRecs(body: RichNode | null | undefined) {
  const intro: RichNode[] = [];
  const sections: RecSection[] = [];
  let group: string | undefined;
  for (const node of body?.children ?? []) {
    if (node.name === 'Checklist') continue;
    if (node.type === 'h2') {
      const title = textOf(node).trim();
      sections.push({ title, slug: slugify(title), nodes: [], items: [] });
      group = undefined;
      continue;
    }
    const current = sections.at(-1);
    if (!current) {
      intro.push(node);
      continue;
    }
    current.nodes.push(node);
    if (node.type === 'h3') group = textOf(node).trim();
    if (node.type === 'ul' || node.type === 'ol') {
      for (const li of node.children ?? []) {
        const text = textOf(li).trim();
        if (text) current.items.push({ text, url: firstLink(li), group });
      }
    }
  }
  return { intro, sections };
}
