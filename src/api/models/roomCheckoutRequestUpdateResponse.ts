/* eslint-disable */
import type { RoomCheckoutRequestUpdateResponseData } from './roomCheckoutRequestUpdateResponseData';
import type { Error } from './error';

export interface RoomCheckoutRequestUpdateResponse {
  success: boolean;
  /** @nullable */
  data?: RoomCheckoutRequestUpdateResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
