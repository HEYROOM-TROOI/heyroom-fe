/* eslint-disable */
import type { SeoFooterSettingsHomeStatsItem } from './seoFooterSettingsHomeStatsItem';

export type SeoFooterSettingsHome = {
  /** @nullable */
  hero_image_file_id: string | null;
  /** @nullable */
  hero_image_2_file_id: string | null;
  show_stats: boolean;
  /** @maxItems 4 */
  stats: SeoFooterSettingsHomeStatsItem[];
};
