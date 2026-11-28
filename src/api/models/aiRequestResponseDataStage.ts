/* eslint-disable */

export type AiRequestResponseDataStage = typeof AiRequestResponseDataStage[keyof typeof AiRequestResponseDataStage];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AiRequestResponseDataStage = {
  RECEIVED: 'RECEIVED',
  THINKING: 'THINKING',
  TOOL_RUNNING: 'TOOL_RUNNING',
  ANSWERING: 'ANSWERING',
} as const;
