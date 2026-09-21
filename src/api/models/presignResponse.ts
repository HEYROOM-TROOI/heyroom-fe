/* eslint-disable */
import type { PresignResponseData } from './presignResponseData';
import type { Error } from './error';

export interface PresignResponse {
  success: boolean;
  data?: PresignResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
