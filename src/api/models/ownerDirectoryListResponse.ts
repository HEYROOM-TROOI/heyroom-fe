/* eslint-disable */
import type { OwnerDirectoryListData } from './ownerDirectoryListData';
import type { Error } from './error';

export interface OwnerDirectoryListResponse {
  success: boolean;
  data?: OwnerDirectoryListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
