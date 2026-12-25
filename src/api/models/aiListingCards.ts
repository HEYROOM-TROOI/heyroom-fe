/* eslint-disable */
import type { AiListingCardsType } from './aiListingCardsType';
import type { AiListingItem } from './aiListingItem';

export interface AiListingCards {
  type: AiListingCardsType;
  /** @minimum 0 */
  count: number;
  /** @maxItems 5 */
  items: AiListingItem[];
}
