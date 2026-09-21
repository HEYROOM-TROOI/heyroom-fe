/* eslint-disable */
import type { RoomCheckoutRequestListResponseData } from './roomCheckoutRequestListResponseData';
import type { Error } from './error';

export interface RoomCheckoutRequestListResponse {
  success: boolean;
  /** @nullable */
  data?: RoomCheckoutRequestListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
