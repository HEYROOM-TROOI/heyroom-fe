/* eslint-disable */
import type { RoomCheckoutRequestListResponseDataRowsItemStatus } from './roomCheckoutRequestListResponseDataRowsItemStatus';
import type { RoomCheckoutRequestListResponseDataRowsItemResident } from './roomCheckoutRequestListResponseDataRowsItemResident';

export type RoomCheckoutRequestListResponseDataRowsItem = {
  id: string;
  status: RoomCheckoutRequestListResponseDataRowsItemStatus;
  /** @nullable */
  requested_move_out_at: string | null;
  created_at: string;
  resident: RoomCheckoutRequestListResponseDataRowsItemResident;
};
