import type { Collection } from 'tinacms';

export const GlobalCollection: Collection = {
  label: 'Global',
  name: 'global',
  path: 'src/content/global',
  format: 'json',
  ui: { global: true },
  fields: [
    {
      type: 'object',
      label: 'Header',
      name: 'header',
      fields: [
        { type: 'image', label: 'Logo', name: 'logo' },
        { type: 'string', label: 'Name', name: 'name' },
        {
          type: 'object',
          label: 'Nav Links',
          name: 'nav',
          list: true,
          ui: { itemProps: (item) => ({ label: item?.label ?? 'Link' }) },
          fields: [
            { type: 'string', label: 'Label', name: 'label' },
            { type: 'string', label: 'Href', name: 'href' },
          ],
        },
      ],
    },
    {
      type: 'object',
      label: 'Footer',
      name: 'footer',
      fields: [
        {
          type: 'object',
          label: 'Columns',
          name: 'columns',
          list: true,
          ui: { itemProps: (item) => ({ label: item?.heading ?? 'Column' }) },
          fields: [
            { type: 'string', label: 'Heading', name: 'heading' },
            {
              type: 'object',
              label: 'Links',
              name: 'links',
              list: true,
              ui: { itemProps: (item) => ({ label: item?.label ?? 'Link' }) },
              fields: [
                { type: 'string', label: 'Label', name: 'label' },
                { type: 'string', label: 'Href', name: 'href' },
              ],
            },
          ],
        },
        {
          type: 'object',
          label: 'More links (the column of other pages)',
          name: 'more',
          fields: [
            { type: 'string', label: 'Heading', name: 'heading' },
            {
              type: 'object',
              label: 'Links',
              name: 'links',
              list: true,
              ui: { itemProps: (item) => ({ label: item?.label ?? 'Link' }) },
              fields: [
                { type: 'string', label: 'Label', name: 'label' },
                { type: 'string', label: 'Href', name: 'href' },
              ],
            },
          ],
        },
        { type: 'string', label: 'Social links heading', name: 'elsewhere' },
        {
          type: 'object',
          label: 'Painting captions',
          name: 'painting',
          fields: [
            { type: 'string', label: 'Title', name: 'title' },
            { type: 'string', label: 'Left place', name: 'left' },
            { type: 'string', label: 'Left place, in Punjabi', name: 'leftPunjabi' },
            { type: 'string', label: 'Left note', name: 'leftNote' },
            { type: 'string', label: 'Right place', name: 'right' },
            { type: 'string', label: 'Right note', name: 'rightNote' },
          ],
        },
        {
          type: 'object',
          label: 'Social Links',
          name: 'social',
          list: true,
          ui: { itemProps: (item) => ({ label: item?.url ?? 'Link' }) },
          fields: [
            {
              type: 'object',
              label: 'Icon',
              name: 'icon',
              fields: [{ type: 'string', label: 'Name', name: 'name' }],
            },
            { type: 'string', label: 'URL', name: 'url' },
          ],
        },
        {
          type: 'object',
          label: 'Tagline (Memento Homo)',
          name: 'tagline',
          fields: [
            { type: 'string', label: 'Link Label', name: 'label' },
            { type: 'string', label: 'Link URL', name: 'url' },
            { type: 'string', label: 'Suffix Text', name: 'suffix' },
          ],
        },
        {
          type: 'object',
          label: 'Colophon (Built with…)',
          name: 'colophon',
          fields: [
            { type: 'string', label: 'Prefix Text', name: 'prefix' },
            { type: 'string', label: 'Link Label', name: 'label' },
            { type: 'string', label: 'Link URL', name: 'url' },
          ],
        },
      ],
    },
    {
      // Buttons, labels and short lines that every design shows. One set of
      // words for all four designs; each design decides where they go.
      type: 'object',
      label: 'Site text (buttons and labels)',
      name: 'ui',
      fields: [
        { type: 'string', label: 'Menu button', name: 'menu' },
        { type: 'string', label: 'Menu button when open', name: 'close' },
        { type: 'string', label: 'Change design button', name: 'changeDesign' },
        { type: 'string', label: 'Search button', name: 'search' },
        { type: 'string', label: 'Tea link in the phone menu', name: 'teaLink' },
        {
          type: 'object',
          label: 'Design hint (bar at the top)',
          name: 'designHint',
          fields: [
            { type: 'string', label: 'Text', name: 'text' },
            { type: 'string', label: 'Link', name: 'link' },
          ],
        },
        {
          type: 'object',
          label: 'Design picker',
          name: 'switcher',
          fields: [
            { type: 'string', label: 'Title', name: 'title' },
            { type: 'string', label: 'Text', name: 'body', ui: { component: 'textarea' } },
            { type: 'string', label: 'Current design badge', name: 'current' },
            { type: 'string', label: 'Random button', name: 'surprise' },
            { type: 'string', label: 'Note about light and dark', name: 'themeNote' },
          ],
        },
        {
          type: 'object',
          label: 'Page not found (404)',
          name: 'notFound',
          fields: [
            { type: 'string', label: 'Heading', name: 'heading' },
            { type: 'string', label: 'Text', name: 'body', ui: { component: 'textarea' } },
            { type: 'string', label: 'Home button', name: 'home' },
            { type: 'string', label: 'Home button note', name: 'homeNote' },
            { type: 'string', label: 'Search button', name: 'search' },
            {
              type: 'object',
              label: 'Pages to suggest',
              name: 'links',
              list: true,
              ui: { itemProps: (item) => ({ label: item?.label ?? 'Link' }) },
              fields: [
                { type: 'string', label: 'Label', name: 'label' },
                { type: 'string', label: 'Href', name: 'href' },
                { type: 'string', label: 'Note', name: 'note' },
              ],
            },
          ],
        },
        {
          type: 'object',
          label: 'Writing list page',
          name: 'posts',
          fields: [
            { type: 'string', label: 'Heading', name: 'heading' },
            { type: 'string', label: 'Intro', name: 'intro', ui: { component: 'textarea' } },
          ],
        },
        {
          type: 'object',
          label: 'Poems list page',
          name: 'poems',
          fields: [
            { type: 'string', label: 'Heading', name: 'heading' },
            { type: 'string', label: 'Intro', name: 'intro', ui: { component: 'textarea' } },
          ],
        },
        {
          type: 'object',
          label: 'Tags page',
          name: 'tags',
          fields: [
            { type: 'string', label: 'Heading', name: 'heading' },
            { type: 'string', label: 'Intro', name: 'intro', ui: { component: 'textarea' } },
            { type: 'string', label: 'Back to all tags link', name: 'allTags' },
          ],
        },
        {
          type: 'object',
          label: 'Videos and reels',
          name: 'media',
          fields: [
            { type: 'string', label: 'Sound off label', name: 'soundOff' },
            { type: 'string', label: 'Sound on label', name: 'soundOn' },
            { type: 'string', label: 'Play button', name: 'play' },
            { type: 'string', label: 'Pause button', name: 'pause' },
            { type: 'string', label: 'Watch on Instagram link', name: 'watch' },
            { type: 'string', label: 'More reels heading', name: 'moreReels' },
            { type: 'string', label: 'Drums note', name: 'drums' },
          ],
        },
      ],
    },
  ],
};
