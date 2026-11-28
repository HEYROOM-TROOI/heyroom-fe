/* eslint-disable */
import type { AiToolName } from './aiToolName';
import type { AiToolResultStatus } from './aiToolResultStatus';
import type { AiToolResultDisplay } from './aiToolResultDisplay';

export interface AiToolResult {
  tool: AiToolName;
  status: AiToolResultStatus;
  display: AiToolResultDisplay;
}
