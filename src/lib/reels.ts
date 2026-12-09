/**
 * Hark's tabla reels from Instagram (@talesofhark).
 *
 * Only reels with `src` are hosted here; the rest link out to Instagram.
 * Captions are Hark's own, shortened.
 */

export interface Reel {
  slug: string;
  title: string;
  /** One line under the title, in Hark's voice. */
  note: string;
  url: string;
  /** Path without extension. `${src}.webm`, `${src}.mp4`, `${src}-poster.webp`. */
  src?: string;
  /** Portrait 9:16 unless set. */
  w?: number;
  h?: number;
  seconds?: number;
}

export const reels: Reel[] = [
  {
    slug: 'i-wanna-be-yours',
    title: 'I Wanna Be Yours',
    note: 'People say "I love you". I play tabla on Arctic Monkeys.',
    url: 'https://www.instagram.com/talesofhark/reel/DcgETYxtBom/',
    src: '/reels/tabla-i-wanna-be-yours',
    w: 540,
    h: 960,
    seconds: 43,
  },
  {
    slug: 'where-is-my-husband',
    title: 'Where Is My Husband!',
    note: 'Tabla practice with RAYE.',
    url: 'https://www.instagram.com/talesofhark/reel/DcWDpmBt6rn/',
    src: '/reels/tabla-where-is-my-husband',
    w: 480,
    h: 540,
    seconds: 84,
  },
  {
    slug: 'beanie',
    title: 'Beanie',
    note: "Chezile's Beanie, in Dadra, 6 beats.",
    url: 'https://www.instagram.com/talesofhark/reel/DaaPBbotfWB/',
  },
  {
    slug: 'merry-go-round-of-life',
    title: 'Merry-Go-Round of Life',
    note: "Howl's Moving Castle, with Ektaal and Dadra. The tabla comes in at 0:57.",
    url: 'https://www.instagram.com/talesofhark/reel/DWWhJ9JkxYe/',
  },
  {
    slug: 'sunday-sewa',
    title: 'Sunday tabla sewa',
    note: 'At the Newcastle Gurdwara.',
    url: 'https://www.instagram.com/talesofhark/reel/DeWzydFzHOW/',
  },
];

export const featuredReel = reels[0];

/** Reels hosted on this site, in order. */
export const hostedReels = reels.filter((r) => r.src);
