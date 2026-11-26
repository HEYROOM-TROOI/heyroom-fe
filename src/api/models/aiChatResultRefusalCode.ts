/* eslint-disable */

export type AiChatResultRefusalCode = typeof AiChatResultRefusalCode[keyof typeof AiChatResultRefusalCode];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AiChatResultRefusalCode = {
  OUT_OF_SCOPE: 'OUT_OF_SCOPE',
  NO_DATA: 'NO_DATA',
  NOT_PERMITTED: 'NOT_PERMITTED',
  NEEDS_CLARIFICATION: 'NEEDS_CLARIFICATION',
} as const;
