/* eslint-disable */
import type { RoomResponseData } from './roomResponseData';
import type { Error } from './error';

export interface RoomResponse {
  success: boolean;
  data?: RoomResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
