import type { BadgeVariant } from "@/components/ui/badge";
import type { ResidenceInfo } from "@/api/models/residenceInfo";

/**
 * Tenant detail page types
 */

export interface TenantDetail {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  dateOfBirth: string;
  status: "active" | "inactive";
  checkInDate: string;
  room: string;
  building: string;
  apartment: string;
  bed: string;
  residences: ResidenceInfo[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  roommates: Array<{
    id: string;
    name: string;
    phone: string;
    bed: string;
  }>;
  contract: {
    number: string;
    startDate: string;
    endDate: string;
    deposit: number;
    monthlyRent: number;
  };
  documents: Array<{
    id: string;
    name: string;
    type: string;
    uploadedAt: string;
  }>;
  history: Array<{
    id: string;
    action: string;
    actor: string;
    time: string;
    note?: string;
  }>;
}

export interface Roommate {
  id: string;
  name: string;
  phone: string;
  bed: string;
}

export interface InfoRowProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number | null | undefined;
}

export interface TenantProfileCardProps {
  tenant: {
    id: string;
    full_name: string;
    status: string;
    room?: string;
    building?: string;
    bed?: string;
    [key: string]: unknown;
  };
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
}

export interface TenantTabsProps {
  tenant: {
    id: string;
    full_name: string;
    email?: string | null;
    phone?: string | null;
    id_card?: string | null;
    date_of_birth?: string | null;
    emergency_contact_name?: string | null;
    emergency_contact_phone?: string | null;
    emergency_contact_relationship?: string | null;
    status: string;
    [key: string]: unknown;
  };
}

export interface ContractsTabProps {
  tenantId: string;
}

export interface ContractDetailDialogProps {
  contractId: string;
  onClose: () => void;
  onEdit: () => void;
}

export interface ContractCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  residentId: string;
  onSuccess: () => void;
}

export interface ContractEditDialogProps {
  contractId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  residentId: string;
}

export type DocumentSlot = {
  type: "id_card_front" | "id_card_back" | "portrait" | "bicycle" | "motorcycle" | "car";
  label: string;
  file: File | null;
  preview: string | null;
  uploading: boolean;
  fileId: string | null;
};

export interface TenantEditFormProps {
  id: string;
}
export type DocumentStatus = "pending" | "approved" | "rejected";

export interface ResidentDocumentItem {
  id: string;
  resident_id: string;
  file_id: string;
  document_type: string;
  document_name: string | null;
  description: string | null;
  is_primary: boolean;
  status?: DocumentStatus;
  verified_at?: string | null;
  verified_by?: string | null;
  created_at: string;
  updated_at: string | null;
}
