/* eslint-disable */
import type { RoommateRequestResidentStatus } from './roommateRequestResidentStatus';

export interface RoommateRequestResident {
  id: string;
  full_name: string;
  /** @nullable */
  phone: string | null;
  /** @nullable */
  id_card: string | null;
  /** @nullable */
  date_of_birth: string | null;
  /** @nullable */
  nationality: string | null;
  /** @nullable */
  job: string | null;
  status: RoommateRequestResidentStatus;
}
