/* eslint-disable */
import type { RoomCheckoutRequestResponseDataResidentUser } from './roomCheckoutRequestResponseDataResidentUser';

export type RoomCheckoutRequestResponseDataResident = {
  id: string;
  full_name: string;
  /** @nullable */
  email: string | null;
  /** @nullable */
  phone: string | null;
  /** @nullable */
  id_card: string | null;
  status: string;
  user_id: string;
  /** @nullable */
  user: RoomCheckoutRequestResponseDataResidentUser;
  /** @nullable */
  date_of_birth: string | null;
  /** @nullable */
  nationality: string | null;
  /** @nullable */
  job: string | null;
  /** @nullable */
  emergency_contact_name: string | null;
  /** @nullable */
  emergency_contact_phone: string | null;
  /** @nullable */
  emergency_contact_relationship: string | null;
  version: number;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
};
