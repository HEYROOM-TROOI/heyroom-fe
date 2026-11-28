/* eslint-disable */
import type { AiChatResult } from './aiChatResult';
import type { Error } from './error';

export interface AiChatResultResponse {
  success: boolean;
  data?: AiChatResult;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
