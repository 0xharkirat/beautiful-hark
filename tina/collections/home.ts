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
  label: 'Home page',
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

    // ── The words around the lists. One set, read by all four designs: a design
    // that has no place for a field simply does not show it.
    {
      type: 'object',
      name: 'tabla',
      label: 'Tabla',
      fields: [
        { type: 'string', name: 'heading', label: 'Heading' },
        { type: 'string', name: 'body', label: 'Text', ui: { component: 'textarea' } },
      ],
    },
    {
      type: 'object',
      name: 'journeyIntro',
      label: 'Journey heading',
      fields: [
        { type: 'string', name: 'heading', label: 'Heading' },
        { type: 'string', name: 'sub', label: 'Line under the heading' },
        { type: 'string', name: 'moreLabel', label: 'Link to the full story' },
      ],
    },
    {
      type: 'object',
      name: 'found',
      label: 'The 404 sign story (Docs)',
      fields: [
        { type: 'string', name: 'where', label: 'Where' },
        { type: 'string', name: 'signLabel', label: 'The sign, for screen readers', ui: { component: 'textarea' } },
        {
          type: 'object',
          list: true,
          name: 'steps',
          label: 'Steps',
          ui: { itemProps: (item) => ({ label: `${item?.when ?? ''} ${item?.text ?? ''}`.trim() || 'New step' }) },
          fields: [
            { type: 'string', name: 'when', label: 'When' },
            { type: 'string', name: 'text', label: 'What happened' },
          ],
        },
      ],
    },
    {
      type: 'object',
      name: 'work',
      label: 'What I do',
      fields: [
        { type: 'string', name: 'heading', label: 'Heading' },
        { type: 'string', name: 'sub', label: 'Line under the heading' },
        {
          type: 'object',
          name: 'software',
          label: 'Software',
          fields: [
            { type: 'string', name: 'title', label: 'Title' },
            { type: 'string', name: 'headline', label: 'Headline (Docs)' },
            { type: 'rich-text', name: 'body', label: 'Text' },
            { type: 'string', name: 'stack', label: 'Tools (Docs badges)', list: true },
            { type: 'string', name: 'productLabel', label: 'Product link text' },
            { type: 'string', name: 'productUrl', label: 'Product link' },
            { type: 'string', name: 'linkLabel', label: 'Projects link text' },
            { type: 'string', name: 'linkUrl', label: 'Projects link' },
          ],
        },
        {
          type: 'object',
          name: 'videos',
          label: 'Videos',
          fields: [
            { type: 'string', name: 'title', label: 'Title' },
            { type: 'string', name: 'headline', label: 'Headline (Docs)' },
            { type: 'string', name: 'body', label: 'Text', ui: { component: 'textarea' } },
            { type: 'string', name: 'linkLabel', label: 'Link text' },
            { type: 'string', name: 'linkUrl', label: 'Link' },
          ],
        },
        {
          type: 'object',
          name: 'words',
          label: 'Words',
          fields: [
            { type: 'string', name: 'title', label: 'Title' },
            { type: 'string', name: 'headline', label: 'Headline (Docs)' },
            { type: 'string', name: 'body', label: 'Text', ui: { component: 'textarea' } },
            { type: 'string', name: 'verse', label: 'A line of a poem' },
            { type: 'string', name: 'verseFrom', label: 'Poem it is from' },
            { type: 'string', name: 'verseHref', label: 'Link to that poem' },
            { type: 'string', name: 'linkLabel', label: 'Link text' },
            { type: 'string', name: 'linkUrl', label: 'Link' },
          ],
        },
        {
          type: 'object',
          name: 'tea',
          label: 'Tea',
          fields: [
            { type: 'string', name: 'title', label: 'Title' },
            { type: 'string', name: 'body', label: 'Text', ui: { component: 'textarea' } },
            { type: 'string', name: 'linkLabel', label: 'Button text' },
          ],
        },
        {
          type: 'object',
          name: 'recs',
          label: 'Recommendations (Soft)',
          fields: [
            { type: 'string', name: 'title', label: 'Title' },
            { type: 'string', name: 'body', label: 'Text', ui: { component: 'textarea' } },
          ],
        },
      ],
    },
    {
      type: 'object',
      name: 'wallIntro',
      label: 'Photo wall heading',
      fields: [
        { type: 'string', name: 'heading', label: 'Heading' },
        { type: 'string', name: 'sub', label: 'Line under the heading' },
        { type: 'string', name: 'hint', label: 'Hint (Monochrome)' },
      ],
    },
    {
      type: 'object',
      name: 'lists',
      label: 'Writing and poems lists',
      fields: [
        { type: 'string', name: 'latest', label: 'Heading over both (Docs)' },
        { type: 'string', name: 'writing', label: 'Writing heading' },
        { type: 'string', name: 'poems', label: 'Poems heading' },
        { type: 'string', name: 'all', label: '"All" link text' },
      ],
    },
  ],
};
