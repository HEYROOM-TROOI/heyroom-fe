import { mainInstance } from "@/api/mutator/custom-instance";

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}

export type MeterType = "ELECTRICITY" | "WATER";
export interface Reading {
  id: string;
  value: number;
  source: "IOT" | "OCR" | "MANUAL" | "TENANT";
  photo_file_id: string | null;
  created_at: string;
  created_by_name: string | null;
  reject_reason: string | null;
}
export interface MeterState {
  previous: Reading | null;
  current: Reading | null;
  pending: Reading | null;
  rejected: Reading | null;
}
export interface MeterRoom {
  room_id: string;
  room_name: string;
  property_id: string;
  property_name: string;
  contract_id: string;
  resident_name: string | null;
  water_mode: "METER" | "PER_PERSON";
  electricity_unit_price: number | null;
  water_unit_price: number | null;
  electricity: MeterState;
  water: MeterState | null;
}

export const meterKeys = {
  list: (propertyId: string, period: string) =>
    ["/api/v1/meter-readings", propertyId, period] as const,
};

export const listMeterReadings = (params: { property_id?: string; period: string }) =>
  mainInstance<Envelope<{ period: string; rows: MeterRoom[] }>>({
    url: "/api/v1/meter-readings",
    method: "GET",
    params,
  });

export const submitMeterReading = (body: {
  room_id: string;
  period: string;
  meter_type: MeterType;
  reading_value: number;
  photo_file_id?: string | null;
  note?: string;
}) =>
  mainInstance<Envelope<{ id: string; status: "PENDING" | "APPROVED" }>>({
    url: "/api/v1/meter-readings",
    method: "POST",
    data: body,
  });

export const reviewMeterReading = (
  id: string,
  body: { decision: "APPROVE" | "REJECT"; reason?: string; corrected_value?: number },
) =>
  mainInstance<Envelope<{ id: string; status: string }>>({
    url: `/api/v1/meter-readings/${id}/review`,
    method: "POST",
    data: body,
  });

/** YYYY-MM in Vietnam time, shifted by `months`. */
export function periodOf(months = 0): string {
  const now = new Date(Date.now() + 7 * 3_600_000);
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + months, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
