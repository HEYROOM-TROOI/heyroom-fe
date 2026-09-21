/* eslint-disable */

/**
 * Contract type
 */
export type ContractUpdateBodyContractType = typeof ContractUpdateBodyContractType[keyof typeof ContractUpdateBodyContractType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractUpdateBodyContractType = {
  residential_lease: 'residential_lease',
  room_rental: 'room_rental',
  service_agreement: 'service_agreement',
  other: 'other',
} as const;
