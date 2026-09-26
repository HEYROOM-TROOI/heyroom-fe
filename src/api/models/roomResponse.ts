/* eslint-disable */
import type { RoomResponseData } from './roomResponseData';
import type { RoomResponseErrorsItem } from './roomResponseErrorsItem';

export interface RoomResponse {
  success: boolean;
  data?: RoomResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: RoomResponseErrorsItem[] | null;
}
