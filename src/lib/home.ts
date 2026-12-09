/**
 * Copy for the home page sections that Tina does not hold yet.
 *
 * Every fact here is taken from src/content/pages/about.mdx. If the two ever
 * disagree, the about page is right and this file is stale.
 */

/** Finishes the sentence "I am a ..." in the hero. */
export const roles = [
  'software engineer at SSW',
  'tabla player',
  'poet, now and then',
  'video maker',
  'tea drinker, all day',
];

import type { ClipName, PhotoName } from './photos';

export interface Stop {
  year: string;
  place: 'Amritsar' | 'Sydney' | 'Newcastle';
  title: string;
  body: string;
  image?: { src: string; alt: string };
  /** A photo from src/lib/photos.ts, in place of image. */
  photo?: PhotoName;
}

/** A real sequence, oldest first, so the years are the markers. */
export const journey: Stop[] = [
  {
    year: '2009',
    place: 'Amritsar',
    title: 'First time on stage',
    body: 'A school play based on Cinderella. I found Cinderella for the Prince. I started tabla a few years later, in Year 5.',
    image: {
      src: '/uploads/about/hark-year1-play-cinderella.webp',
      alt: 'Hark in the school play Cinderella, Class 1 Annual Function, 2009',
    },
  },
  {
    year: '2022',
    place: 'Sydney',
    title: 'Landed in Australia',
    body: "January. I lived with my uncle Herry and his family, worked in his pizza shop, and we played UNO most nights.",
  },
  {
    year: '2023',
    place: 'Newcastle',
    title: 'Arrived on an Amazon truck',
    body: 'I worked in an Amazon warehouse then. My first trip to Newcastle was on one of the trucks, as a passenger.',
  },
  {
    year: '2024',
    place: 'Newcastle',
    title: 'Error 404 - Developer Not Found',
    body: 'A sign on the SSW office wall, "we are hiring". I had 8 minutes before my tram, and I went in.',
    photo: 'ssw-team-desks',
  },
  {
    year: '2025',
    place: 'Newcastle',
    title: 'Software engineer at SSW',
    body: 'I emailed about every 3 months for a year. Intern in April, full time 5 months later.',
    image: {
      src: '/uploads/about/hark-firebootcamp-graduation.webp',
      alt: 'Hark at his FireBootCamp graduation',
    },
  },
];

export interface WallItem {
  photo?: PhotoName;
  clip?: ClipName;
  caption: string;
}

/** The "Life at SSW" wall on the home page. No order, so no numbers. */
export const wall: WallItem[] = [
  { photo: 'slashnew-team', caption: 'The SSW stand at SlashNEW 2026' },
  { clip: 'office-beanbag', caption: 'Pizza and a beanbag' },
  { photo: 'slashnew-golf', caption: 'Mini golf between talks' },
  { photo: 'ssw-team-alpacas', caption: 'The team, and the alpacas' },
  { clip: 'office-pizza-selfie', caption: 'Pizza night in the Newcastle office' },
  { photo: 'yakshaver-selfie', caption: 'At the YakShaver stand' },
  { photo: 'slashnew-toss-up', caption: 'The toy toss game' },
  { clip: 'office-user-group', caption: 'A full room at a user group night' },
  { photo: 'slashnew-stand-chat', caption: 'A chat at the stand' },
  { photo: 'speakers-room', caption: 'At the speakers room door' },
  { clip: 'office-pizza-night', caption: 'A wave from the back' },
  { photo: 'slashnew-crowd', caption: 'The Newcastle tech crowd' },
  { photo: 'beach-quad-bike', caption: 'A day off, on a quad bike' },
];
