"use client";

import { useTranslations } from "next-intl";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetSystemConfigs } from "@/api/endpoints/system-configs";
import type { SystemConfig, SystemConfigConfigGroup } from "@/api/models";
import { SystemConfigGroupPanel } from "./SystemConfigGroupPanel";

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

export function SettingsTabs() {
  const t = useTranslations("content");
  const { data, isLoading, isError } = useGetSystemConfigs(
    { page: 1, pageSize: 100 },
    { query: {} },
  );
  const configs: SystemConfig[] = data?.data?.rows ?? [];

  return (
    <Tabs defaultValue="general" className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">{t("settings.tabs.general")}</TabsTrigger>
        <TabsTrigger value="incidents">{t("settings.tabs.incidents")}</TabsTrigger>
        <TabsTrigger value="payment">{t("settings.tabs.payment")}</TabsTrigger>
        <TabsTrigger value="billing">{t("settings.tabs.billing")}</TabsTrigger>
        <TabsTrigger value="branding">{t("settings.tabs.branding")}</TabsTrigger>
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
    </Tabs>
  );
}
