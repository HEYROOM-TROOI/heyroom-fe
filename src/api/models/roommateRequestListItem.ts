/* eslint-disable */
import type { RoommateRequestListItemStatus } from './roommateRequestListItemStatus';
import type { RoommateRequestResident } from './roommateRequestResident';

export interface RoommateRequestListItem {
  id: string;
  status: RoommateRequestListItemStatus;
  /** @nullable */
  relationship: string | null;
  /** @nullable */
  rejection_reason: string | null;
  created_at: string;
  roommate: RoommateRequestResident;
}
