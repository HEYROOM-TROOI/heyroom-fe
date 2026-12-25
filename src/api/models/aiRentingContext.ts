/* eslint-disable */
import type { AiRentingContextType } from './aiRentingContextType';
import type { AiRentingContextRentalsItem } from './aiRentingContextRentalsItem';
import type { AiListingItem } from './aiListingItem';

export interface AiRentingContext {
  type: AiRentingContextType;
  /** @maxItems 3 */
  rentals: AiRentingContextRentalsItem[];
  /** @maxItems 5 */
  listings: AiListingItem[];
  /** @maxItems 4 */
  areas: string[];
}
