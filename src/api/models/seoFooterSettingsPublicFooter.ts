/* eslint-disable */
import type { SeoFooterSettingsPublicFooterAbout } from './seoFooterSettingsPublicFooterAbout';
import type { SeoFooterSettingsPublicFooterColumnsItem } from './seoFooterSettingsPublicFooterColumnsItem';
import type { SeoFooterSettingsPublicFooterContact } from './seoFooterSettingsPublicFooterContact';
import type { SeoFooterSettingsPublicFooterLegal } from './seoFooterSettingsPublicFooterLegal';
import type { SeoFooterSettingsPublicFooterPartnersItem } from './seoFooterSettingsPublicFooterPartnersItem';
import type { SeoFooterSettingsPublicFooterCopyright } from './seoFooterSettingsPublicFooterCopyright';
import type { SeoFooterSettingsPublicFooterSocial } from './seoFooterSettingsPublicFooterSocial';

export type SeoFooterSettingsPublicFooter = {
  about: SeoFooterSettingsPublicFooterAbout;
  /** @maxItems 4 */
  columns: SeoFooterSettingsPublicFooterColumnsItem[];
  contact: SeoFooterSettingsPublicFooterContact;
  legal: SeoFooterSettingsPublicFooterLegal;
  /** @maxItems 24 */
  partners: SeoFooterSettingsPublicFooterPartnersItem[];
  copyright: SeoFooterSettingsPublicFooterCopyright;
  show_social: boolean;
  social: SeoFooterSettingsPublicFooterSocial;
};
