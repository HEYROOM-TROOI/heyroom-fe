/* eslint-disable */
import type { SeoFooterSettingsMeta } from './seoFooterSettingsMeta';
import type { SeoFooterSettingsOpenGraph } from './seoFooterSettingsOpenGraph';
import type { SeoFooterSettingsPublicFooter } from './seoFooterSettingsPublicFooter';
import type { SeoFooterSettingsDashboardFooter } from './seoFooterSettingsDashboardFooter';

export interface SeoFooterSettings {
  meta: SeoFooterSettingsMeta;
  open_graph: SeoFooterSettingsOpenGraph;
  public_footer: SeoFooterSettingsPublicFooter;
  dashboard_footer: SeoFooterSettingsDashboardFooter;
}
