/* eslint-disable */

export type PostCreateBodyTargetType = typeof PostCreateBodyTargetType[keyof typeof PostCreateBodyTargetType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PostCreateBodyTargetType = {
  all: 'all',
  building: 'building',
  apartment: 'apartment',
  floor: 'floor',
  room: 'room',
} as const;
