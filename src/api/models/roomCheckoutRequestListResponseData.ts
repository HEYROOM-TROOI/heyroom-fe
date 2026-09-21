/* eslint-disable */
import type { RoomCheckoutRequestListResponseDataRowsItem } from './roomCheckoutRequestListResponseDataRowsItem';

/**
 * @nullable
 */
export type RoomCheckoutRequestListResponseData = {
  count: number;
  rows: RoomCheckoutRequestListResponseDataRowsItem[];
  page: number;
  limit: number;
  total_pages: number;
} | null;
