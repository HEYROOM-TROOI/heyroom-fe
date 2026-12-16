/* eslint-disable */
import type { SeoFooterSettings } from './seoFooterSettings';

/**
 * @nullable
 */
export type PublicSiteSettingsResponseData = {
  value: SeoFooterSettings;
  company_name: string;
  /** @nullable */
  og_image_url: string | null;
  /** @nullable */
  hero_image_url: string | null;
  /** @nullable */
  hero_image_2_url: string | null;
  /** @nullable */
  updated_at: string | null;
} | null;
