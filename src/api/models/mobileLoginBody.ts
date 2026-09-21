/* eslint-disable */
import type { MobileLoginBodyDeviceInfo } from './mobileLoginBodyDeviceInfo';

export interface MobileLoginBody {
  email?: string;
  phone?: string;
  /**
   * @minLength 1
   * @maxLength 128
   */
  password: string;
  device_info?: MobileLoginBodyDeviceInfo;
}
