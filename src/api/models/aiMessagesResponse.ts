/* eslint-disable */
import type { AiMessagesResponseData } from './aiMessagesResponseData';
import type { Error } from './error';

export interface AiMessagesResponse {
  success: boolean;
  /** @nullable */
  data?: AiMessagesResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
