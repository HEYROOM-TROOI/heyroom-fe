/* eslint-disable */

export type TechnicianTeam = typeof TechnicianTeam[keyof typeof TechnicianTeam];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const TechnicianTeam = {
  OWNER: 'OWNER',
  HEYROOM: 'HEYROOM',
} as const;
