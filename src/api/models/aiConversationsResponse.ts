/* eslint-disable */
import type { AiConversationsResponseData } from './aiConversationsResponseData';
import type { Error } from './error';

export interface AiConversationsResponse {
  success: boolean;
  /** @nullable */
  data?: AiConversationsResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
