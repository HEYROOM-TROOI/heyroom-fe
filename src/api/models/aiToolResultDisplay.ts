/* eslint-disable */
import type { AiToolResultDisplayType } from './aiToolResultDisplayType';
import type { AiToolResultDisplayItemsItem } from './aiToolResultDisplayItemsItem';

export type AiToolResultDisplay = {
  type: AiToolResultDisplayType;
  /** @minimum 0 */
  count: number;
  /** @maxItems 5 */
  items: AiToolResultDisplayItemsItem[];
};
