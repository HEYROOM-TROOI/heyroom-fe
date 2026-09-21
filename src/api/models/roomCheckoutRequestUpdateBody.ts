/* eslint-disable */

export interface RoomCheckoutRequestUpdateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  request_reason?: string;
  /**
   * @maxLength 5000
   * @nullable
   */
  request_note?: string | null;
  /** @nullable */
  requested_move_out_at?: string | null;
}
