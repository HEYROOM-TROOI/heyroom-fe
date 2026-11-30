/* eslint-disable */
import type { SeoFooterSettingsOpenGraphTitle } from './seoFooterSettingsOpenGraphTitle';
import type { SeoFooterSettingsOpenGraphDescription } from './seoFooterSettingsOpenGraphDescription';
import type { SeoFooterSettingsOpenGraphTwitterCard } from './seoFooterSettingsOpenGraphTwitterCard';

export type SeoFooterSettingsOpenGraph = {
  title: SeoFooterSettingsOpenGraphTitle;
  description: SeoFooterSettingsOpenGraphDescription;
  twitter_card: SeoFooterSettingsOpenGraphTwitterCard;
  /** @nullable */
  image_file_id: string | null;
};
