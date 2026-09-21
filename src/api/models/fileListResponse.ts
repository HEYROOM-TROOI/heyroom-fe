/* eslint-disable */
import type { FileListData } from './fileListData';
import type { Error } from './error';

export interface FileListResponse {
  success: boolean;
  data?: FileListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
