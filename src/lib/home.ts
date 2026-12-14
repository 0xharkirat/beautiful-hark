/**
 * The home page's journey timeline and "Life at SSW" photo wall.
 *
 * The words live in Tina (collection "home", src/content/home/index.json) so
 * they are edited at /admin like every other page. This file only reads them
 * and makes them safe for the four designs to render.
 */
import client from '../../tina/__generated__/client';
import { localMedia } from './media';
import { clips, photos, type ClipName, type PhotoName } from './photos';

export interface Stop {
  year: string;
  place: string;
  title: string;
  body: string;
  image?: { src: string; alt: string };
  /** A photo from src/lib/photos.ts, in place of image. */
  photo?: PhotoName;
}

export interface WallItem {
  photo?: PhotoName;
  clip?: ClipName;
  caption: string;
}

const isPhoto = (n?: string | null): n is PhotoName => !!n && n in photos;
const isClip = (n?: string | null): n is ClipName => !!n && n in clips;

/**
 * Tina gives null for a field nobody filled in, and the designs test with
 * `stop.image &&`. An image with no file would pass that test and render a
 * broken picture, so empties are dropped here, once, rather than in 4 places.
 */
type HomeDoc = Awaited<ReturnType<typeof client.queries.home>>['data']['home'];

/** The words around the lists: headings, card text, link labels. */
export type HomeCopy = Pick<HomeDoc, 'tabla' | 'journeyIntro' | 'found' | 'work' | 'wallIntro' | 'lists'>;

export async function getHomeSections(): Promise<{ journey: Stop[]; wall: WallItem[]; copy: HomeCopy }> {
  const res = await client.queries.home({ relativePath: 'index.json' });
  const doc = res.data.home;

  const journey: Stop[] = (doc.journey ?? []).flatMap((s): Stop[] => {
    if (!s?.year || !s.title) return [];
    const stop: Stop = { year: s.year, place: s.place ?? '', title: s.title, body: s.body ?? '' };
    if (isPhoto(s.photo)) stop.photo = s.photo;
    else if (s.image?.src) stop.image = { src: localMedia(s.image.src), alt: s.image.alt ?? '' };
    return [stop];
  });

  const wall: WallItem[] = (doc.wall ?? []).flatMap((w): WallItem[] => {
    if (!w?.caption) return [];
    if (isClip(w.clip)) return [{ clip: w.clip, caption: w.caption }];
    if (isPhoto(w.photo)) return [{ photo: w.photo, caption: w.caption }];
    return [];
  });

  const { tabla, journeyIntro, found, work, wallIntro, lists } = doc;
  return { journey, wall, copy: { tabla, journeyIntro, found, work, wallIntro, lists } };
}
