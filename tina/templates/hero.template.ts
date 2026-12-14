import type { Template } from 'tinacms';
import { photos } from '../../src/lib/photos';

export const heroBlockSchema: Template = {
	name: 'hero',
	label: 'Hero',
	fields: [
		{ type: 'string', label: 'Headline', name: 'headline' },
		{ type: 'string', label: 'Tagline', name: 'tagline' },
		{ type: 'string', label: 'Background', name: 'background' },
		{ type: 'string', label: 'Body Text', name: 'text', ui: { component: 'textarea' } },
		{
			type: 'object', label: 'Image', name: 'image',
			fields: [
				{ name: 'src', label: 'Image Source', type: 'image' },
				{ name: 'alt', label: 'Alt Text', type: 'string' },
				{ name: 'videoSrc', label: 'Video Source (MP4/WebM)', type: 'image' },
				{ name: 'videoUrl', label: 'YouTube Embed URL', type: 'string' },
			],
		},
		{ type: 'boolean', label: 'Show starfield', name: 'starfield' },
		// The words around the name. One set, read by all four designs; a design
		// with no place for a field does not show it.
		{ type: 'string', label: 'Before the name (Editorial: "Hi, I\'m")', name: 'greeting' },
		{ type: 'string', label: 'Name in Gurmukhi', name: 'nativeName' },
		{ type: 'string', label: 'Role line (Docs badge)', name: 'role' },
		{ type: 'string', label: 'Where (Editorial, above the name)', name: 'location' },
		{ type: 'string', label: 'One line about me', name: 'lede', ui: { component: 'textarea' } },
		{ type: 'string', label: 'Main button text', name: 'primaryLabel' },
		{ type: 'string', label: 'Main button link', name: 'primaryHref' },
		{ type: 'string', label: 'Second button text', name: 'secondaryLabel' },
		{ type: 'string', label: 'Second button link', name: 'secondaryHref' },
		{ type: 'string', label: 'Third link text (Monochrome)', name: 'tertiaryLabel' },
		{ type: 'string', label: 'Third link (Monochrome)', name: 'tertiaryHref' },
		{ type: 'string', label: 'Film caption', name: 'filmCaption' },
		{ type: 'string', label: 'Film hint (Monochrome)', name: 'filmHint' },
		{
			type: 'object', label: 'Fact sheet (Monochrome)', name: 'facts', list: true,
			ui: { itemProps: (item) => ({ label: `${item?.label ?? ''}: ${item?.value ?? ''}` }) },
			fields: [
				{ type: 'string', name: 'label', label: 'Label' },
				{ type: 'string', name: 'value', label: 'Value' },
				{ type: 'boolean', name: 'punjabi', label: 'Value is in Gurmukhi' },
			],
		},
		{
			type: 'object', label: 'Photo stack (Editorial)', name: 'photos', list: true,
			ui: { itemProps: (item) => ({ label: item?.caption || 'New photo' }) },
			fields: [
				{ type: 'string', name: 'photo', label: 'Photo', options: Object.keys(photos) },
				{ type: 'string', name: 'caption', label: 'Caption' },
				{ type: 'string', name: 'focus', label: 'Focus point (CSS object-position, optional)' },
			],
		},

	],
	ui: {
		defaultItem: {
			tagline: "Here's some text above the other text",
			headline: 'Astro + TinaCMS, ready to ship',
			starfield: true,
		},
	},
};
