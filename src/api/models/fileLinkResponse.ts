/* eslint-disable */
import type { FileLinkResponseData } from './fileLinkResponseData';
import type { Error } from './error';

export interface FileLinkResponse {
  success: boolean;
  data?: FileLinkResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
