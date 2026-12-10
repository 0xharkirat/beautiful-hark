/**
 * Serves a Tina media file from this site instead of Tina Cloud's CDN.
 *
 * On a Tina Cloud build, every media field comes back rewritten to
 * https://assets.tina.io/<project>/[__staging/<branch>/__file/]<path>. That host
 * only holds what Tina's media sync has copied, and the hero films prove it is
 * not everything: on the switcher preview hero-wide.webm, hero-wide.mp4 and
 * hero-tall.mp4 all failed to load from it while hero-tall.webm worked. So any
 * design that showed the wide cut on a desktop showed a frozen poster.
 *
 * The files themselves are committed under public/uploads (Tina's media is
 * repo-based), so the site already serves every one of them. Pointing back at
 * /uploads also saves a connection to a second origin on the first screen.
 */
const TINA_ASSET = /^https:\/\/assets\.tina\.io\/[^/]+\/(?:__staging\/.+?\/__file\/)?(.+)$/;

export function localMedia<T extends string | null | undefined>(src: T): T {
  if (!src) return src;
  const m = TINA_ASSET.exec(src);
  return (m ? `/uploads/${m[1]}` : src) as T;
}
