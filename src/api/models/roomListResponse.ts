/* eslint-disable */
import type { RoomListData } from './roomListData';
import type { Error } from './error';

export interface RoomListResponse {
  success: boolean;
  data?: RoomListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
