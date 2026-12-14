/**
 * Short rich text from Tina (a card's body with a link or two) as plain data.
 *
 * TinaMarkdown renders through its own components, so a design's scoped CSS
 * never reaches the <p> and <a> it makes, and the card text lost its size and
 * the links lost their underline. Turning the tree into paragraphs of text and
 * links lets each design render them in its own template, with its own classes.
 * Only text, links, bold and italic are kept; that is all a card body needs.
 */
export interface Piece {
  text: string;
  url?: string;
}

interface Node {
  type?: string;
  text?: string;
  url?: string;
  children?: Node[];
}

const safe = (url?: string) =>
  url && /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(url) ? url : undefined;

function walk(node: Node, out: Piece[], url?: string) {
  if (typeof node.text === 'string') {
    const last = out[out.length - 1];
    if (last && last.url === url) last.text += node.text;
    else out.push(url ? { text: node.text, url } : { text: node.text });
    return;
  }
  const here = node.type === 'a' ? safe(node.url) : url;
  for (const c of node.children ?? []) walk(c, out, here);
}

/** Paragraphs, each a list of pieces. Empty input gives no paragraphs. */
export function inlineText(tree: unknown): Piece[][] {
  const root = tree as Node | null | undefined;
  if (!root?.children) return [];
  return root.children
    .map((block) => {
      const pieces: Piece[] = [];
      walk(block, pieces);
      return pieces;
    })
    .filter((p) => p.some((x) => x.text.trim()));
}
