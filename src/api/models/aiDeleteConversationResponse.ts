/* eslint-disable */
import type { AiDeleteConversationResponseData } from './aiDeleteConversationResponseData';
import type { Error } from './error';

export interface AiDeleteConversationResponse {
  success: boolean;
  /** @nullable */
  data?: AiDeleteConversationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
