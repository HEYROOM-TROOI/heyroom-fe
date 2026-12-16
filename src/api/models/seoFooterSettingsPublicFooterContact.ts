/* eslint-disable */
import type { SeoFooterSettingsPublicFooterContactAddress } from './seoFooterSettingsPublicFooterContactAddress';
import type { SeoFooterSettingsPublicFooterContactHours } from './seoFooterSettingsPublicFooterContactHours';

export type SeoFooterSettingsPublicFooterContact = {
  /**
   * @maxLength 30
   * @nullable
   */
  phone: string | null;
  /**
   * @maxLength 120
   * @nullable
   */
  email: string | null;
  address: SeoFooterSettingsPublicFooterContactAddress;
  hours: SeoFooterSettingsPublicFooterContactHours;
};
