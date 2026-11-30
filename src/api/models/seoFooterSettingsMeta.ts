/* eslint-disable */
import type { SeoFooterSettingsMetaTitle } from './seoFooterSettingsMetaTitle';
import type { SeoFooterSettingsMetaDescription } from './seoFooterSettingsMetaDescription';
import type { SeoFooterSettingsMetaKeywords } from './seoFooterSettingsMetaKeywords';

export type SeoFooterSettingsMeta = {
  title: SeoFooterSettingsMetaTitle;
  /** @maxLength 80 */
  title_template: string;
  description: SeoFooterSettingsMetaDescription;
  keywords: SeoFooterSettingsMetaKeywords;
  /**
   * @nullable
   * @pattern ^[A-Za-z0-9_-]{1,100}$
   */
  google_verification: string | null;
  /**
   * @nullable
   * @pattern ^[A-Za-z0-9_-]{1,100}$
   */
  bing_verification: string | null;
  allow_indexing: boolean;
};
