/* eslint-disable */
import type { AiToolResult } from './aiToolResult';
import type { AiHistoryMessageAllOfRefusal } from './aiHistoryMessageAllOfRefusal';

export type AiHistoryMessageAllOf = {
  tool_results: AiToolResult[];
  /** @nullable */
  refusal: AiHistoryMessageAllOfRefusal;
};
