/* eslint-disable */
import type { RoomCheckoutRequestCreateResponseData } from './roomCheckoutRequestCreateResponseData';
import type { Error } from './error';

export interface RoomCheckoutRequestCreateResponse {
  success: boolean;
  /** @nullable */
  data?: RoomCheckoutRequestCreateResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
