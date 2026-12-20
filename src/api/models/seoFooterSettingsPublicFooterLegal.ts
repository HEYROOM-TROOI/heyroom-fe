/* eslint-disable */
import type { SeoFooterSettingsPublicFooterLegalLicense } from './seoFooterSettingsPublicFooterLegalLicense';

export type SeoFooterSettingsPublicFooterLegal = {
  /**
   * @maxLength 160
   * @nullable
   */
  company_name: string | null;
  /**
   * @maxLength 30
   * @nullable
   */
  tax_code: string | null;
  license: SeoFooterSettingsPublicFooterLegalLicense;
};
