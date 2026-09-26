/* eslint-disable */
import type { RoomListResponseData } from './roomListResponseData';
import type { Error } from './error';

export interface RoomListResponse {
  success: boolean;
  /** @nullable */
  data?: RoomListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
