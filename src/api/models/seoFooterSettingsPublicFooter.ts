/* eslint-disable */
import type { SeoFooterSettingsPublicFooterAbout } from './seoFooterSettingsPublicFooterAbout';
import type { SeoFooterSettingsPublicFooterColumn1Heading } from './seoFooterSettingsPublicFooterColumn1Heading';
import type { SeoFooterSettingsPublicFooterColumn2Heading } from './seoFooterSettingsPublicFooterColumn2Heading';
import type { SeoFooterSettingsPublicFooterCopyright } from './seoFooterSettingsPublicFooterCopyright';
import type { SeoFooterSettingsPublicFooterSocial } from './seoFooterSettingsPublicFooterSocial';

export type SeoFooterSettingsPublicFooter = {
  about: SeoFooterSettingsPublicFooterAbout;
  column1_heading: SeoFooterSettingsPublicFooterColumn1Heading;
  column2_heading: SeoFooterSettingsPublicFooterColumn2Heading;
  copyright: SeoFooterSettingsPublicFooterCopyright;
  show_social: boolean;
  social: SeoFooterSettingsPublicFooterSocial;
};
