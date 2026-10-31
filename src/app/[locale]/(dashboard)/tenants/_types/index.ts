export type TenantStatus = "active" | "moved_out" | "pending" | "inactive";

export type ResidenceRecordStatus =
  | "not_registered"
  | "in_progress"
  | "returned"
  | "registered"
  | "expiring_soon"
  | "expired"
  | "pending_deletion"
  | "deleted";

export interface Tenant {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  status: TenantStatus;
  residenceRecordStatus: ResidenceRecordStatus;
  room: string;
  building: string;
  checkInDate: string;
}

export interface StatusConfig {
  label: string;
  variant: "success" | "default" | "warning" | "secondary";
}

export * from "./import";
