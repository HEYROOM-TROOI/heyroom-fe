/* eslint-disable */

export type PostUpdateBodyTargetType = typeof PostUpdateBodyTargetType[keyof typeof PostUpdateBodyTargetType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostUpdateBodyTargetType = {
  all: 'all',
  building: 'building',
  apartment: 'apartment',
  floor: 'floor',
  room: 'room',
} as const;
