/**
 * The site's buttons, labels and short lines (Global > Site text in Tina).
 *
 * One set of words for all four designs. Read once per build and shared, so a
 * page that renders the header, the switcher and a reel asks Tina once.
 */
import { getGlobal, type CmsGlobal } from './data';

export type SiteText = NonNullable<CmsGlobal['ui']>;

let cached: Promise<SiteText> | undefined;

export function getUi(): Promise<SiteText> {
  cached ??= getGlobal().then((r) => (r.data?.global?.ui ?? {}) as SiteText);
  return cached;
}
