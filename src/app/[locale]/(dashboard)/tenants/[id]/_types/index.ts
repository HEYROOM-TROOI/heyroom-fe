export type TenantDetailStatus = "active" | "inactive";

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface Roommate {
  id: string;
  name: string;
  phone: string;
  bed: string;
}

export interface TenantContract {
  number: string;
  startDate: string;
  endDate: string;
  deposit: number;
  monthlyRent: number;
}

export interface TenantDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
}

export interface TenantHistoryItem {
  id: string;
  action: string;
  actor: string;
  time: string;
  note: string;
}

export interface TenantDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  dateOfBirth: string;
  status: TenantDetailStatus;
  checkInDate: string;
  room: string;
  building: string;
  apartment: string;
  bed: string;
  emergencyContact: EmergencyContact;
  roommates: Roommate[];
  contract: TenantContract;
  documents: TenantDocument[];
  history: TenantHistoryItem[];
}
