/* eslint-disable */
import type { SeoFooterSettingsPublicFooterColumnsItemLinksItemLabel } from './seoFooterSettingsPublicFooterColumnsItemLinksItemLabel';

export type SeoFooterSettingsPublicFooterColumnsItemLinksItem = {
  label: SeoFooterSettingsPublicFooterColumnsItemLinksItemLabel;
  /**
   * @maxLength 500
   * @pattern ^(\/(?![/\\])[^\s\\]*|https:\/\/[^\s]+)$
   */
  href: string;
};
