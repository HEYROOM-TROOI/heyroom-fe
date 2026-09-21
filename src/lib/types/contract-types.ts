/**
 * Contract Types Helper
 *
 * Maps contract_type_id (UUID) to display labels.
 * See: contract-and-contract-types.md
 */

export interface ContractType {
  id: string;
  code: string;
  name_vi: string;
  name_en: string;
  description?: string | null;
}

/**
 * Default contract type codes for fallback (if API not available)
 */
export const DEFAULT_CONTRACT_TYPES: ContractType[] = [
  {
    id: "default-residential-lease",
    code: "residential_lease",
    name_vi: "Thuê nhà/căn hộ",
    name_en: "Residential Lease",
    description: "Hợp đồng thuê toàn bộ nhà hoặc căn hộ",
  },
  {
    id: "default-room-rental",
    code: "room_rental",
    name_vi: "Thuê phòng",
    name_en: "Room Rental",
    description: "Hợp đồng thuê phòng đơn lẻ",
  },
  {
    id: "default-service-agreement",
    code: "service_agreement",
    name_vi: "Hợp đồng dịch vụ",
    name_en: "Service Agreement",
    description: "Hợp đồng cung cấp dịch vụ",
  },
  {
    id: "default-other",
    code: "other",
    name_vi: "Khác",
    name_en: "Other",
    description: "Các loại hợp đồng khác",
  },
];

/**
 * Convert contract type code to default ID (for backward compatibility)
 */
export function getContractTypeCodeAsId(code: string): string {
  const type = DEFAULT_CONTRACT_TYPES.find((t) => t.code === code);
  return type?.id || "default-other";
}

/**
 * Get contract type label by code (fallback for legacy contract_type string)
 */
export function getContractTypeLabelByCode(code: string): string {
  const type = DEFAULT_CONTRACT_TYPES.find((t) => t.code === code);
  return type?.name_vi || code;
}

/**
 * Get contract type label by ID
 */
export function getContractTypeLabelById(id: string, contractTypes: ContractType[]): string {
  const type = contractTypes.find((t) => t.id === id);
  return type?.name_vi || id;
}

/**
 * Convert API contract types to Select options.
 * Ensures the currently selected contract type always appears in the list,
 * even if the contract types API list hasn't loaded yet or doesn't include it.
 */
export function contractTypesToSelectOptions(
  contractTypes: ContractType[],
  currentContractType?: ContractType | null | undefined,
): { value: string; label: string }[] {
  const currentId = currentContractType?.id;
  const hasCurrent = currentId && contractTypes.some((t) => t.id === currentId);
  const merged = hasCurrent
    ? contractTypes
    : currentContractType
      ? [...contractTypes, currentContractType]
      : contractTypes;
  return merged.map((type) => ({
    value: type.id,
    label: `${type.name_vi} (${type.code})`,
  }));
}
