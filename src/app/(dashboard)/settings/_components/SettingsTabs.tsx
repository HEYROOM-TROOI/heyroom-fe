"use client";

import { useMemo } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetSystemConfigs } from "@/api/endpoints/system-configs";
import type { SystemConfig } from "@/api/models";
import { GeneralSettings } from "./GeneralSettings";
import { IncidentSettings } from "./IncidentSettings";
import { PaymentSettings } from "./PaymentSettings";
import { BrandingSettings } from "./BrandingSettings";

function findConfig(
  configs: SystemConfig[] | undefined,
  configKey: string,
): SystemConfig | undefined {
  return configs?.find((c) => c.config_key === configKey);
}

export function SettingsTabs() {
  const { data, isLoading } = useGetSystemConfigs({ page: 1, pageSize: 100 }, { query: {} });

  const configs = data?.data?.rows;

  const generalConfig = useMemo(() => findConfig(configs, "GENERAL_SETTINGS"), [configs]);

  const incidentConfig = useMemo(() => findConfig(configs, "INCIDENT_SETTINGS"), [configs]);

  const paymentConfig = useMemo(() => findConfig(configs, "PAYMENT_SETTINGS"), [configs]);

  const brandConfig = useMemo(() => findConfig(configs, "BRAND_SETTINGS"), [configs]);

  return (
    <Tabs defaultValue="general">
      <TabsList>
        <TabsTrigger value="general">Chung</TabsTrigger>
        <TabsTrigger value="incidents">Sự cố</TabsTrigger>
        <TabsTrigger value="billing">Thanh toán</TabsTrigger>
        <TabsTrigger value="branding">Thương hiệu</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="mt-4">
        <GeneralSettings generalConfig={generalConfig} isLoading={isLoading} />
      </TabsContent>

      <TabsContent value="incidents" className="mt-4">
        <IncidentSettings incidentConfig={incidentConfig} isLoading={isLoading} />
      </TabsContent>

      <TabsContent value="billing" className="mt-4">
        <PaymentSettings paymentConfig={paymentConfig} isLoading={isLoading} />
      </TabsContent>

      <TabsContent value="branding" className="mt-4">
        <BrandingSettings brandConfig={brandConfig} isLoading={isLoading} />
      </TabsContent>
    </Tabs>
  );
}
