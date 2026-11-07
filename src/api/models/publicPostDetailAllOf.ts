/* eslint-disable */
import type { PublicPostBodyMedia } from './publicPostBodyMedia';

/**
 * @nullable
 */
export type PublicPostDetailAllOf = {
  content: string;
  /**
   * @maxLength 255
   * @nullable
   */
  seo_title: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  seo_description: string | null;
  /** @maxItems 2 */
  body_media: PublicPostBodyMedia[];
} | null;
