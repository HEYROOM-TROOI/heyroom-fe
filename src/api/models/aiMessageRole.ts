/* eslint-disable */

export type AiMessageRole = typeof AiMessageRole[keyof typeof AiMessageRole];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AiMessageRole = {
  USER: 'USER',
  ASSISTANT: 'ASSISTANT',
} as const;
