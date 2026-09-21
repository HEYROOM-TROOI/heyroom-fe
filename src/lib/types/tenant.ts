export type TenantStatus = "active" | "inactive" | "pending" | "moved_out";

export interface Tenant {
  id: string;
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  dateOfBirth?: string;
  avatar?: string;
  status: TenantStatus;
  checkInDate?: string;
  checkOutDate?: string;
  buildingId?: string;
  apartmentId?: string;
  roomId?: string;
  bedId?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  createdAt: string;
  updatedAt: string;
}
