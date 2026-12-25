/* eslint-disable */
import type { AiListingItemAreaRange } from './aiListingItemAreaRange';

export interface AiListingItem {
  slug: string;
  title: string;
  address: string;
  /**
   * @minimum 0
   * @nullable
   */
  min_rent: number | null;
  /**
   * @minimum 0
   * @nullable
   */
  max_rent: number | null;
  /** @nullable */
  area_range: AiListingItemAreaRange;
  /** @minimum 0 */
  vacant_room_count: number;
}
