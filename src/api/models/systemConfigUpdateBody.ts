/* eslint-disable */
import type { SystemConfigUpdateBodyConfigGroup } from './systemConfigUpdateBodyConfigGroup';
import type { SystemConfigUpdateBodyConfigValue } from './systemConfigUpdateBodyConfigValue';

export interface SystemConfigUpdateBody {
  /**
   * @minLength 3
   * @maxLength 100
   */
  config_key?: string;
  config_group?: SystemConfigUpdateBodyConfigGroup;
  /** @nullable */
  description?: string | null;
  config_value?: SystemConfigUpdateBodyConfigValue;
  is_active?: boolean;
}
