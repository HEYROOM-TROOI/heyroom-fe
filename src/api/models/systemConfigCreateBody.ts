/* eslint-disable */
import type { SystemConfigCreateBodyConfigGroup } from './systemConfigCreateBodyConfigGroup';
import type { SystemConfigCreateBodyConfigValue } from './systemConfigCreateBodyConfigValue';

export interface SystemConfigCreateBody {
  /**
   * @minLength 3
   * @maxLength 100
   */
  config_key: string;
  config_group: SystemConfigCreateBodyConfigGroup;
  description?: string;
  config_value: SystemConfigCreateBodyConfigValue;
  is_active?: boolean;
}
