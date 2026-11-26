/* eslint-disable */
import type { AiRequestStatus } from './aiRequestStatus';
import type { AiRequestResponseDataStage } from './aiRequestResponseDataStage';
import type { AiChatResult } from './aiChatResult';

/**
 * @nullable
 */
export type AiRequestResponseData = {
  request_id: string;
  conversation_id: string;
  status: AiRequestStatus;
  stage: AiRequestResponseDataStage;
  result: AiChatResult;
  /** @nullable */
  error_code?: string | null;
} | null;
