import type { Collection } from 'tinacms';
import { clips, photos } from '../../src/lib/photos';

/**
 * The home page sections that are lists rather than page blocks: the journey
 * timeline and the "Life at SSW" photo wall. Every design reads them.
 *
 * Photos and clips are a fixed choice, not an upload. Each one needs two
 * resized WebP files and a width and height in src/lib/photos.ts, so a name
 * that is not in that file would render a broken image. Adding a new photo is
 * still a code change; choosing, ordering and captioning them is not.
 */
const photoOptions = Object.keys(photos);
const clipOptions = Object.keys(clips);

export const HomeCollection: Collection = {
  name: 'home',
  label: 'Home page sections',
  path: 'src/content/home',
  format: 'json',
  ui: {
    // One document. Creating or deleting it would break the home page.
    allowedActions: { create: false, delete: false },
  },
  fields: [
    {
      type: 'object',
      list: true,
      name: 'journey',
      label: 'Journey timeline (oldest first)',
      ui: { itemProps: (item) => ({ label: `${item?.year ?? ''} ${item?.title ?? ''}`.trim() || 'New stop' }) },
      fields: [
        { type: 'string', name: 'year', label: 'Year', required: true },
        {
          type: 'string',
          name: 'place',
          label: 'Place',
          required: true,
          options: ['Amritsar', 'Sydney', 'Newcastle'],
        },
        { type: 'string', name: 'title', label: 'Title', required: true },
        { type: 'string', name: 'body', label: 'Text', required: true, ui: { component: 'textarea' } },
        {
          type: 'string',
          name: 'photo',
          label: 'Photo from the photo library (optional)',
          options: photoOptions,
        },
        {
          type: 'object',
          name: 'image',
          label: 'Or an uploaded image (optional, used when no photo is picked)',
          fields: [
            { type: 'image', name: 'src', label: 'Image' },
            { type: 'string', name: 'alt', label: 'Alt text' },
          ],
        },
      ],
    },
    {
      type: 'object',
      list: true,
      name: 'wall',
      label: 'Life at SSW photo wall',
      ui: { itemProps: (item) => ({ label: item?.caption || 'New photo' }) },
      fields: [
        { type: 'string', name: 'caption', label: 'Caption', required: true },
        {
          type: 'string',
          name: 'photo',
          label: 'Photo',
          options: photoOptions,
        },
        {
          type: 'string',
          name: 'clip',
          label: 'Or a short looping clip (used instead of the photo)',
          options: clipOptions,
        },
      ],
    },
  ],
};
