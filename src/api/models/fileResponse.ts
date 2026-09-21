/* eslint-disable */
import type { FileResponseData } from './fileResponseData';
import type { Error } from './error';

export interface FileResponse {
  success: boolean;
  data?: FileResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
