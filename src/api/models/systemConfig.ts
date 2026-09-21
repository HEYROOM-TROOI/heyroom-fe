/* eslint-disable */
import type { SystemConfigConfigGroup } from './systemConfigConfigGroup';
import type { SystemConfigConfigValue } from './systemConfigConfigValue';

export interface SystemConfig {
  id: string;
  config_key: string;
  config_group: SystemConfigConfigGroup;
  /** @nullable */
  description: string | null;
  config_value: SystemConfigConfigValue;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
