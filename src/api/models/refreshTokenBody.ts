/* eslint-disable */
import type { RefreshTokenBodyDeviceInfo } from './refreshTokenBodyDeviceInfo';

export interface RefreshTokenBody {
  refresh_token?: string;
  device_info?: RefreshTokenBodyDeviceInfo;
}
