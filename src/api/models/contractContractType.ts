/* eslint-disable */

/**
 * Contract type (Loại HĐ)
 */
export type ContractContractType = typeof ContractContractType[keyof typeof ContractContractType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractContractType = {
  residential_lease: 'residential_lease',
  room_rental: 'room_rental',
  service_agreement: 'service_agreement',
  other: 'other',
} as const;
