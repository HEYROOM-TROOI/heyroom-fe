/* eslint-disable */
import type { File } from './file';
import type { Error } from './error';

export interface FileArrayResponse {
  success: boolean;
  /** @nullable */
  data?: File[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
