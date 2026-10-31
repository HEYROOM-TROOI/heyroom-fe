/* eslint-disable */

/**
 * @nullable
 */
export type ContractSignatureMethod = typeof ContractSignatureMethod[keyof typeof ContractSignatureMethod] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ContractSignatureMethod = {
  PAPER_SCAN: 'PAPER_SCAN',
  EXTERNAL_ESIGN: 'EXTERNAL_ESIGN',
  IN_APP_ACCEPTANCE: 'IN_APP_ACCEPTANCE',
} as const;
