import { mainInstance } from "@/api/mutator/custom-instance";

export interface DashboardEnvelope<T> {
  success: boolean;
  data?: T | null;
  trace_id: string | null;
  timestamp: string;
  errors: unknown[] | null;
}

export interface DashboardProperty {
  id: string;
  name: string;
  status: string;
}

export interface DashboardOccupancy {
  unit: "room";
  definition: "active_room_contract_as_of_date";
  total_rooms: number;
  rentable_rooms: number;
  occupied_rooms: number;
  vacant_rooms: number;
  reserved_rooms: number;
  maintenance_rooms: number;
  status_conflicts: number;
  rate_percent: number | null;
}

export interface DashboardPropertyOccupancy extends DashboardOccupancy {
  property_id: string;
  property_name: string;
  people_present: number;
  guests_present: number;
}

export interface DashboardFinance {
  currency: "VND";
  definition: "issued_rental_statements_and_confirmed_payments";
  issued_period: string;
  collected_period: string;
  outstanding_period: string;
  outstanding_total: string;
  overdue_total: string;
  unpaid_bills: number;
  pending_payment_reports: number;
  trend: Array<{ period: string; issued: string; collected: string }>;
}

export interface DashboardFinanceAgingItem {
  bucket: "not_yet_due" | "d1_30" | "d31_60" | "d61_90" | "d90_plus";
  amount: string;
  bills: number;
}

export interface OwnerDashboardFinance extends DashboardFinance {
  aging: DashboardFinanceAgingItem[];
}

export interface DashboardOperations {
  incidents: { open: number; urgent: number };
  devices: {
    total: number;
    online: number;
    offline: number;
    faulty: number;
    unclaimed: number;
  };
}

interface DashboardPortfolio {
  generated_at: string;
  as_of: string;
  timezone: string;
  period: string;
  selected_property_id: string | null;
  properties: DashboardProperty[];
  occupancy: DashboardOccupancy;
  property_occupancy: DashboardPropertyOccupancy[];
  current_residents: { people_present: number; guests_present: number };
  finance: DashboardFinance;
  operations: DashboardOperations;
  availability: {
    incidents: "READ_ONLY_SUMMARY";
    device_usage: "NOT_IMPLEMENTED";
    ai_assistant: "NOT_IMPLEMENTED";
  };
}

export interface OwnerDashboard extends Omit<DashboardPortfolio, "finance"> {
  role: "owner";
  finance: OwnerDashboardFinance;
  actions: {
    pending_inquiries: number;
    signed_future_contracts: number;
    pending_signature_contracts: number;
    ending_contracts: number;
    contract_expiry_window_days: number;
    draft_bills: number;
    bills_needing_attention: number;
    contracts_without_bill: number;
    tenant_onboarding: {
      invites_open: number;
      invites_expired: number;
      invites_delivery_failed: number;
      access_pending_activation: number;
    };
    upcoming_viewings: {
      count: number;
      items: Array<{
        id: string;
        preferred_at: string;
        property_name: string;
        room_name: string | null;
      }>;
    };
    vacant_rooms_without_active_listing: number;
  };
}

export interface AdminDashboard extends DashboardPortfolio {
  role: "admin";
  platform: {
    users: number;
    owners: number;
    residents: number;
    pending_owner_applications: number;
    oldest_pending_owner_application_at: string | null;
  };
  marketplace: {
    inquiries: {
      by_status: { PENDING: number; ACCEPTED: number; DECLINED: number; COMPLETED: number };
      oldest_pending_at: string | null;
    };
    listings: {
      DRAFT: number;
      PUBLISHED: number;
      ARCHIVED: number;
      published_without_rentable_room: number;
    };
  };
  content: { pending_post_reviews: number };
  contracts: {
    pending_signature: number;
    signed_awaiting_activation: number;
    ending_within_window: number;
    window_days: number;
  };
  notifications: { failed_7d: number; expired_7d: number };
  audit: { dead_letters: number };
  growth: Array<{
    period: string;
    new_users: number;
    new_owners: number;
    new_contracts: number;
    platform_revenue: number;
  }>;
  plans: Array<{ code: string; name: string; owners: number }>;
  finance_context: "tenant_to_landlord_not_heyroom_revenue";
}

export interface TenantDashboard {
  role: "tenant";
  generated_at: string;
  as_of: string;
  timezone: string;
  contracts: Array<{
    id: string;
    contract_number: string;
    property_id: string;
    property_name: string;
    building_name: string | null;
    room_id: string;
    room_name: string;
    start_date: string;
    end_date: string | null;
    status: string;
  }>;
  bills: TenantBill[];
  onboarding: {
    linked_resident: boolean;
    pending_invite: boolean;
    pending_relationship_review: boolean;
    pending_signature: number;
    signed_pending_activation: number;
  };
  incidents: { total: number; open: number; urgent: number };
  next_due_bill: TenantBill | null;
  usage_definition: "issued_bill_snapshot_not_live_meter";
  availability: DashboardPortfolio["availability"];
}

/** Electricity in kWh, water in m³. DEVICE: live from the room's meter device; READING: approved monthly readings. */
export interface TenantMeter {
  source: "DEVICE" | "READING" | "NONE";
  period: string | null;
  meter_value: number | null;
  used: number | null;
  unit_price: number | null;
  estimated_cost: number | null;
  online: boolean | null;
  last_seen_at: string | null;
  power_w: number | null;
  daily: { date: string; used: number }[];
  months: { period: string; used: number | null }[];
}

export interface TenantUsageRoom {
  contract_id: string;
  room_id: string;
  room_name: string;
  property_name: string;
  electricity: TenantMeter;
  water: TenantMeter;
  water_mode: "METER" | "PER_PERSON";
  water_price_per_person: number | null;
}

export interface TenantUsage {
  generated_at: string;
  as_of: string;
  period: string;
  rooms: TenantUsageRoom[];
}

export interface TenantBill {
  id: string;
  bill_code: string;
  period: string;
  property_id: string;
  property_name: string;
  room_name: string;
  due_date: string;
  status: string;
  total_amount: string;
  remaining_amount: string;
  rent_amount: string;
  electricity_usage: string;
  electricity_amount: string;
  water_usage: string;
  water_amount: string;
}

async function getData<T>(
  url: string,
  params?: Record<string, string | undefined>,
): Promise<T> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value) search.set(key, value);
  }
  const query = search.size ? `?${search.toString()}` : "";
  const response = await mainInstance<DashboardEnvelope<T>>({
    url: `${url}${query}`,
    method: "GET",
  });
  if (!response.success || !response.data) {
    // Bilingual generic message — callers usually toast() their own localized copy.
    throw new Error(
      "Không thể tải dữ liệu tổng quan / Failed to load dashboard data. Please try again.",
    );
  }
  return response.data;
}

export function getOwnerDashboard(params: { property_id?: string; period?: string }) {
  return getData<OwnerDashboard>("/api/v1/dashboard/owner", params);
}

export function getAdminDashboard(params: { period?: string }) {
  return getData<AdminDashboard>("/api/v1/dashboard/admin", params);
}

export function getTenantDashboard() {
  return getData<TenantDashboard>("/api/v1/dashboard/tenant");
}

export function getTenantUsage() {
  return getData<TenantUsage>("/api/v1/dashboard/tenant-usage");
}
