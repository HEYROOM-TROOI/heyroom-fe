"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetSystemConfigs } from "@/api/endpoints/system-configs";
import type { SystemConfig, SystemConfigConfigGroup } from "@/api/models";
import { SystemConfigGroupPanel } from "./SystemConfigGroupPanel";
import { SeoFooterSettingsPanel } from "./SeoFooterSettingsPanel";

// Group keys mirror the API enum values; tab titles/descriptions resolve
// from i18n keys under settings.groups.* at render time.
const groups: Array<{
  key: SystemConfigConfigGroup;
  tab: string;
  titleKey: string;
  descriptionKey: string;
}> = [
  {
    key: "GENERAL",
    tab: "general",
    titleKey: "settings.groups.general.title",
    descriptionKey: "settings.groups.general.description",
  },
  {
    key: "INCIDENT",
    tab: "incidents",
    titleKey: "settings.groups.incident.title",
    descriptionKey: "settings.groups.incident.description",
  },
  {
    key: "PAYMENT",
    tab: "payment",
    titleKey: "settings.groups.payment.title",
    descriptionKey: "settings.groups.payment.description",
  },
  {
    key: "BILLING",
    tab: "billing",
    titleKey: "settings.groups.billing.title",
    descriptionKey: "settings.groups.billing.description",
  },
  {
    key: "BRAND",
    tab: "branding",
    titleKey: "settings.groups.brand.title",
    descriptionKey: "settings.groups.brand.description",
  },
];

const VALID_TABS = new Set([...groups.map((group) => group.tab), "seo"]);

export function SettingsTabs() {
  const t = useTranslations("content");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab = tabParam && VALID_TABS.has(tabParam) ? tabParam : "general";
  const { data, isLoading, isError } = useGetSystemConfigs(
    { page: 1, pageSize: 100 },
    { query: {} },
  );
  const configs: SystemConfig[] = data?.data?.rows ?? [];

  const onTabChange = (value: string) => {
    router.replace(`${pathname}?tab=${value}`, { scroll: false });
  };

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">{t("settings.tabs.general")}</TabsTrigger>
        <TabsTrigger value="incidents">{t("settings.tabs.incidents")}</TabsTrigger>
        <TabsTrigger value="payment">{t("settings.tabs.payment")}</TabsTrigger>
        <TabsTrigger value="billing">{t("settings.tabs.billing")}</TabsTrigger>
        <TabsTrigger value="branding">{t("settings.tabs.branding")}</TabsTrigger>
        <TabsTrigger value="seo">{t("settings.tabs.seo")}</TabsTrigger>
      </TabsList>
      {groups.map((group) => {
        const groupConfigs = configs.filter((config) => config.config_group === group.key);
        return (
          <TabsContent key={group.key} value={group.tab}>
            <SystemConfigGroupPanel
              title={t(group.titleKey)}
              description={t(group.descriptionKey)}
              configs={groupConfigs}
              isLoading={isLoading}
              isError={isError}
            />
          </TabsContent>
        );
      })}
      <TabsContent value="seo">
        <SeoFooterSettingsPanel />
      </TabsContent>
    </Tabs>
  );
}
