/* eslint-disable */
import type { BatchLinkRequestMode } from './batchLinkRequestMode';

export interface BatchLinkRequest {
  /** @maxItems 100 */
  file_ids: string[];
  mode?: BatchLinkRequestMode;
}
