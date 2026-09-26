/* eslint-disable */
import type { RoomDeleteResponseErrorsItem } from './roomDeleteResponseErrorsItem';

export interface RoomDeleteResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: RoomDeleteResponseErrorsItem[] | null;
}
