/* eslint-disable */
import type { BedStatus } from './bedStatus';

export interface BedUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  name?: string;
  status?: BedStatus;
}
