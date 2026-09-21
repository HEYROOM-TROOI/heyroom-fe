/* eslint-disable */
import type { RoomCheckoutRequestResponseData } from './roomCheckoutRequestResponseData';
import type { Error } from './error';

export interface RoomCheckoutRequestResponse {
  success: boolean;
  /** @nullable */
  data?: RoomCheckoutRequestResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
