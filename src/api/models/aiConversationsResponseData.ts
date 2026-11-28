/* eslint-disable */
import type { AiConversation } from './aiConversation';

/**
 * @nullable
 */
export type AiConversationsResponseData = {
  /** @minimum 0 */
  count: number;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  page: number;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  pageSize: number;
  rows: AiConversation[];
} | null;
