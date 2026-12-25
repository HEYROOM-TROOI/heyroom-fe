/* eslint-disable */
import type { AiUnpaidRoomsType } from './aiUnpaidRoomsType';
import type { AiUnpaidRoomsBillsItem } from './aiUnpaidRoomsBillsItem';

export interface AiUnpaidRooms {
  type: AiUnpaidRoomsType;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  count: number;
  /** @minimum 0 */
  total: number;
  /** @minimum 0 */
  overdue_count: number;
  /** @maxItems 5 */
  bills: AiUnpaidRoomsBillsItem[];
}
