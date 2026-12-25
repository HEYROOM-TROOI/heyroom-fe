/* eslint-disable */

export type AiUnpaidRoomsBillsItem = {
  id: string;
  room: string;
  period: string;
  /** @minimum 0 */
  unpaid: number;
  /** @minimum 0 */
  waiting: number;
  due_date: string;
  /** @minimum 0 */
  days_overdue: number;
};
