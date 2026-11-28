/* eslint-disable */
import type { AiHistoryMessage } from './aiHistoryMessage';

/**
 * @nullable
 */
export type AiMessagesResponseData = {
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
  rows: AiHistoryMessage[];
} | null;
