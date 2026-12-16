/* eslint-disable */
import type { SeoFooterSettingsPublicFooterPartnersItemGroup } from './seoFooterSettingsPublicFooterPartnersItemGroup';

export type SeoFooterSettingsPublicFooterPartnersItem = {
  /**
   * @minLength 1
   * @maxLength 60
   */
  name: string;
  group: SeoFooterSettingsPublicFooterPartnersItemGroup;
  /**
   * @maxLength 300
   * @nullable
   */
  url: string | null;
  /** @nullable */
  logo_file_id: string | null;
};
