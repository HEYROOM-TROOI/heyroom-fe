/* eslint-disable */
import type { AiToolName } from './aiToolName';
import type { AiQuota } from './aiQuota';

/**
 * @nullable
 */
export type AiCapabilitiesResponseData = {
  enabled: boolean;
  degraded: boolean;
  tools: AiToolName[];
  quota: AiQuota;
} | null;
