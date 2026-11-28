/* eslint-disable */
import type { AiChatResultStatus } from './aiChatResultStatus';
import type { AiChatResultMessage } from './aiChatResultMessage';
import type { AiToolResult } from './aiToolResult';
import type { AiChatResultRefusal } from './aiChatResultRefusal';
import type { AiChatResultCitationsItem } from './aiChatResultCitationsItem';
import type { AiQuota } from './aiQuota';

/**
 * @nullable
 */
export type AiChatResult = {
  request_id: string;
  conversation_id: string;
  status: AiChatResultStatus;
  message: AiChatResultMessage;
  tool_results: AiToolResult[];
  /** @nullable */
  refusal: AiChatResultRefusal;
  /** @maxItems 0 */
  citations: AiChatResultCitationsItem[];
  quota: AiQuota;
} | null;
