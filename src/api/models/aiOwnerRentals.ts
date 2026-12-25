/* eslint-disable */
import type { AiOwnerRentalsType } from './aiOwnerRentalsType';
import type { AiOwnerRentalsRentalsItem } from './aiOwnerRentalsRentalsItem';

export interface AiOwnerRentals {
  type: AiOwnerRentalsType;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  count: number;
  /** @maxItems 5 */
  rentals: AiOwnerRentalsRentalsItem[];
}
