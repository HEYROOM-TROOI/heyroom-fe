import { useQuery } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";

export const RENTAL_STEP_KEYS = [
  "REQUEST",
  "PROFILE",
  "TERMS",
  "LESSOR_SIGN",
  "LESSEE_SIGN",
  "PAYMENT",
  "MOVE_IN",
] as const;
export type RentalStepKey = (typeof RENTAL_STEP_KEYS)[number];
/** done · current (you act) · waiting (the other party acts) · upcoming · soon (not built yet). */
export type RentalStepState = "done" | "current" | "waiting" | "upcoming" | "soon";

export interface RentalProcess {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED" | "CLOSED";
  inquiry_status: "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED";
  version: number;
  request_type: "VIEWING" | "RENTAL";
  created_at: string;
  preferred_at: string | null;
  move_in_date: string | null;
  property: { id: string; name: string; address: string };
  room: {
    id: string;
    name: string;
    monthly_rent: number;
    area_m2: number | null;
    capacity: number;
  } | null;
  tenant: {
    user_id: string | null;
    name: string;
    email: string;
    phone: string | null;
    has_account: boolean;
    legal_complete: boolean;
    legal_missing: string[];
    id_scanned: boolean;
  };
  contract: {
    id: string;
    contract_number: string;
    contract_type_id: string | null;
    status: string;
    version: number;
    start_date: string;
    end_date: string | null;
    monthly_rent: number;
    deposit_amount: number;
    payment_day: number;
    occupant_count?: number;
    vehicle_count?: number;
    signature_method: string | null;
    signed_at: string | null;
  } | null;
  move_in_bill: {
    id: string;
    state: "ISSUED" | "REPORTED" | "PAID" | "DEFERRED";
    status: string;
    total_amount: number;
    paid_amount: number;
    remaining_amount: number;
    due_date: string;
    deferred_reason: string | null;
    pending_count: number;
  } | null;
  steps: { key: RentalStepKey; state: RentalStepState }[];
  current_step: RentalStepKey | null;
  viewer: "owner" | "tenant" | "admin";
  message?: string | null;
  owner_note?: string | null;
  occupant_count?: number | null;
  resident_id?: string | null;
  invitation_pending?: boolean;
  last_cancelled?: { contract_number: string; cancelled_at: string } | null;
  owner?: { name: string | null; phone: string | null };
  move_in_preview?:
    | { item_type: "DEPOSIT" | "RENT"; description: string; amount: number }[]
    | null;
  defaults?: {
    contract_type_id: string | null;
    start_date: string;
    end_date: string;
    monthly_rent: number;
    deposit_amount: number;
    payment_day: number;
    occupant_count?: number;
    vehicle_count?: number;
  } | null;
}

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}

export const RENTALS_QUERY_KEY = ["/api/v1/rentals"];

// The other party moves the process forward; poll while visible (paused in background tabs).
const live = {
  refetchInterval: 15_000,
  refetchIntervalInBackground: false,
  refetchOnWindowFocus: true,
};

export function useRentals(scope: "owner" | "mine", enabled = true) {
  return useQuery({
    queryKey: [...RENTALS_QUERY_KEY, scope],
    queryFn: () =>
      mainInstance<Envelope<{ rows: RentalProcess[] }>>({
        url: "/api/v1/rentals",
        method: "GET",
        params: { scope },
      }),
    enabled,
    ...live,
  });
}

export function useRental(id: string, enabled = true) {
  return useQuery({
    queryKey: [...RENTALS_QUERY_KEY, "detail", id],
    queryFn: () =>
      mainInstance<Envelope<RentalProcess>>({ url: `/api/v1/rentals/${id}`, method: "GET" }),
    enabled: enabled && Boolean(id),
    ...live,
  });
}

export function createRentalResident(
  id: string,
  data: {
    full_name?: string;
    phone?: string | null;
    id_number?: string | null;
    date_of_birth?: string | null;
    gender?: "MALE" | "FEMALE" | "OTHER" | null;
  },
) {
  return mainInstance<Envelope<RentalProcess>>({
    url: `/api/v1/rentals/${id}/resident`,
    method: "POST",
    data,
  });
}

export function openWalkInRental(data: {
  room_id: string;
  email?: string;
  phone?: string;
  full_name?: string;
  move_in_date?: string;
}) {
  return mainInstance<Envelope<{ id: string; invited: boolean; dev_url?: string }>>({
    url: "/api/v1/rentals",
    method: "POST",
    data,
  });
}

export function remindRentalTenant(id: string) {
  return mainInstance<Envelope<{ reminded: boolean }>>({
    url: `/api/v1/rentals/${id}/remind`,
    method: "POST",
  });
}
