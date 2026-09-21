/* eslint-disable */

/**
 * Contract type (Loại HĐ)
 */
export type ContractCreateBodyContractType = typeof ContractCreateBodyContractType[keyof typeof ContractCreateBodyContractType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractCreateBodyContractType = {
  residential_lease: 'residential_lease',
  room_rental: 'room_rental',
  service_agreement: 'service_agreement',
  other: 'other',
} as const;
