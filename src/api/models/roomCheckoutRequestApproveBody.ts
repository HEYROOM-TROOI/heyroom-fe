/* eslint-disable */

export interface RoomCheckoutRequestApproveBody {
  /**
   * Optional reason or note from the admin approving the checkout
   * @maxLength 5000
   * @nullable
   */
  review_reason?: string | null;
  /** Actual move-out time. Defaults to the approval time when omitted */
  move_out_at?: string;
}
