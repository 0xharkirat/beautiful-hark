/**
 * The photos and short clips in public/photos and public/clips.
 *
 * Each photo has 2 WebP files: <name>-640.webp and <name>-<w>.webp. The alt
 * text says what is in the frame, because search engines and screen readers
 * read it in place of the picture.
 */

export interface PhotoMeta {
  /** Width of the large file, in pixels. */
  w: number;
  h: number;
  alt: string;
}

const p = (w: number, h: number, alt: string): PhotoMeta => ({ w, h, alt });

export const photos = {
  'hark-point': p(1280, 1710, 'Hark Singh in a red turban and a black SSW shirt, pointing at the camera'),
  'hark-smile': p(1280, 1710, 'Hark Singh in a red turban and a black SSW shirt, smiling'),
  'hark-laugh': p(1280, 1710, 'Hark Singh in a red turban and a black SSW shirt, laughing'),
  'hark-shrug': p(1280, 1197, 'Hark Singh with both arms out in a shrug'),
  'hark-listen': p(1280, 1710, 'Hark Singh with both hands up at his ears'),
  'hark-side': p(1280, 1710, 'Hark Singh from the side, looking at the camera'),
  'hark-backend-door': p(1280, 853, 'Hark Singh at the door of The Backend room in the SSW office, with 2 peace signs'),
  'ssw-team-desks': p(1280, 853, 'The SSW team at their desks, 3 of them in shirts that say 404'),
  'speakers-room': p(1280, 960, 'Hark Singh in a selfie with 2 speakers at the speakers room door'),
  'yakshaver-selfie': p(1280, 1707, 'Hark Singh in a selfie at the YakShaver stand, with a peace sign'),
  'ssw-team-alpacas': p(1280, 960, 'The SSW team at the YakShaver stand with toy alpacas'),
  'slashnew-wall': p(1024, 683, 'Hark Singh at SlashNEW 2026 in a shirt that says Ignore all previous instructions, with 2 peace signs'),
  'slashnew-team': p(1024, 683, 'Hark Singh with 6 of the SSW team at the SSW stand at SlashNEW 2026'),
  'slashnew-stand-chat': p(1024, 683, 'Hark Singh talking to a visitor at the SSW stand at SlashNEW 2026'),
  'slashnew-crowd': p(1024, 683, 'Hark Singh in the middle of the crowd at SlashNEW 2026'),
  'slashnew-camera': p(1024, 683, 'Hark Singh at the SSW stand while a camera films'),
  'slashnew-golf': p(1024, 683, 'Hark Singh putting on a mini golf mat at SlashNEW 2026'),
  'slashnew-toss': p(1024, 683, 'A visitor throws a toy at the game on the SSW stand while Hark Singh watches'),
  'slashnew-toss-up': p(1024, 683, 'Hark Singh looks up at a toy in the air at the SSW stand'),
  'office-pizza-selfie': p(1280, 960, 'Hark Singh and 3 colleagues with pizza in the SSW Newcastle office'),
  'office-beanbag': p(1280, 1707, 'Hark Singh on a beanbag with a plate of pizza'),
  'office-pizza-night': p(1280, 960, 'Pizza night at the SSW Newcastle office, Hark Singh waves from a chair'),
  'office-user-group': p(1280, 1707, 'A full room at a user group night in the SSW Newcastle office'),
  'ssw-tv-talk': p(1280, 1280, 'Hark Singh giving a talk at the SSW TV desk to a full room'),
  'ssw-tv-code': p(1280, 1280, 'Hark Singh giving a talk at the SSW TV desk, with code on the screen'),
  'beach-quad-bike': p(1280, 853, 'Hark Singh on a quad bike on the beach'),
} satisfies Record<string, PhotoMeta>;

export type PhotoName = keyof typeof photos;

export interface ClipMeta {
  w: number;
  h: number;
  /** Read by screen readers in place of the clip. */
  label: string;
}

const c = (w: number, h: number, label: string): ClipMeta => ({ w, h, label });

export const clips = {
  'office-pizza-selfie': c(540, 404, 'Hark Singh and 3 colleagues with pizza in the SSW Newcastle office'),
  'office-beanbag': c(720, 960, 'Hark Singh on a beanbag with a plate of pizza'),
  'office-pizza-night': c(720, 540, 'Pizza night at the SSW Newcastle office'),
  'office-user-group': c(540, 960, 'A full room at a user group night in the SSW Newcastle office'),
  tabla: c(960, 540, 'Hark Singh playing the tabla'),
} satisfies Record<string, ClipMeta>;

export type ClipName = keyof typeof clips;
