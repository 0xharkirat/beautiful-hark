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

/** The chapters of the home page, in order. A real sequence, so they are numbered. */
export interface Chapter {
  id: string;
  /** Short name, for the river and the keys. */
  name: string;
  /** The heading. */
  title: string;
  /** A year, or a word, beside the number. */
  mark: string;
  /** The colour of the wash behind it. */
  tone: 'gold' | 'sea' | 'rose' | 'leaf' | 'accent';
  /** Short paragraphs, in order. */
  body: string[];
}

export const chapters: Chapter[] = [
  {
    id: 'amritsar',
    name: 'Amritsar',
    title: 'Amritsar, where the stage came first',
    mark: '2009',
    tone: 'gold',
    body: [
      'I was born in Amritsar. Both my parents are teachers.',
      'My first time on a stage was a school play based on Cinderella, in 2009. My job was to find Cinderella for the Prince. I found her.',
      'I wanted to join the Indian Navy. My glasses said no. Then CS50 turned me towards computers, and that was that.',
    ],
  },
  {
    id: 'sydney',
    name: 'Sydney',
    title: 'Sydney, pizza and UNO',
    mark: '2022',
    tone: 'rose',
    body: [
      'In January 2022 I landed in Sydney and moved in with my uncle Herry and his family.',
      'I worked in his pizza shop. Most nights ended with a game of UNO.',
    ],
  },
  {
    id: 'newcastle',
    name: 'Newcastle',
    title: 'Newcastle, by Amazon truck',
    mark: '2023',
    tone: 'sea',
    body: [
      'In 2023 I was working in an Amazon warehouse. My first trip to Newcastle was on one of the trucks, as a passenger.',
      'I came in with the parcels, and I stayed.',
    ],
  },
  {
    id: 'tram',
    name: 'The tram',
    title: 'The 8 minute tram',
    mark: '2024',
    tone: 'accent',
    body: [
      'A sign on the SSW office wall said "Error 404 - Developer Not Found. We are hiring."',
      'I had 8 minutes before my tram. I went in.',
      'Then I emailed them about every 3 months, for a year.',
    ],
  },
  {
    id: 'ssw',
    name: 'SSW',
    title: 'SSW, for real',
    mark: '2025',
    tone: 'sea',
    body: [
      'Intern in April 2025. Full time 5 months later.',
      'Now I work on EagleEye with C#, .NET, Azure, Playwright and Flutter. I do developer relations for TinaCMS, and I make videos with SSW TV.',
    ],
  },
  {
    id: 'tabla',
    name: 'Tabla',
    title: 'Tabla, every weekend',
    mark: 'Since Year 5',
    tone: 'gold',
    body: [
      'I have played tabla since Year 5. Every Saturday and Sunday I play at the Newcastle Gurdwara.',
      'Sometimes I put a song on and play along with it.',
    ],
  },
  {
    id: 'tea',
    name: 'Tea',
    title: 'Tea, all day',
    mark: 'Always',
    tone: 'leaf',
    body: ['I drink tea all day, like Uncle Iroh. If you are in Newcastle, or online, the next cup is on me.'],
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
