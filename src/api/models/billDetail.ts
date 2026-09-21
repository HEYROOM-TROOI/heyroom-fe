/* eslint-disable */
import type { BillItem } from './billItem';

/**
 * @nullable
 */
export type BillDetail = {
  id: string;
  code: string;
  room_id: string;
  resident_id: string;
  billing_period: string;
  due_date: string;
  /** @nullable */
  payment_method: string | null;
  /** @nullable */
  notes: string | null;
  /** @nullable */
  total_amount: number | null;
  status: string;
  /** @nullable */
  created_by: string | null;
  created_at: string;
  /** @nullable */
  room_name: string | null;
  /** @nullable */
  apartment_name: string | null;
  /** @nullable */
  building_name: string | null;
  /** @nullable */
  resident_full_name: string | null;
  /** @nullable */
  resident_email: string | null;
  /** @nullable */
  resident_phone: string | null;
  bill_items?: BillItem[];
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_by: string | null;
  /** @nullable */
  deleted_at: string | null;
} | null;
