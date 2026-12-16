/* eslint-disable */
import type { SeoFooterSettingsPublicFooterColumnsItemHeading } from './seoFooterSettingsPublicFooterColumnsItemHeading';
import type { SeoFooterSettingsPublicFooterColumnsItemLinksItem } from './seoFooterSettingsPublicFooterColumnsItemLinksItem';

export type SeoFooterSettingsPublicFooterColumnsItem = {
  heading: SeoFooterSettingsPublicFooterColumnsItemHeading;
  /** @maxItems 10 */
  links: SeoFooterSettingsPublicFooterColumnsItemLinksItem[];
};
