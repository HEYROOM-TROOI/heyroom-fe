"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetSystemConfigs } from "@/api/endpoints/system-configs";
import type { SystemConfig, SystemConfigConfigGroup } from "@/api/models";
import { SystemConfigGroupPanel } from "./SystemConfigGroupPanel";

const groups: Array<{
  key: SystemConfigConfigGroup;
  tab: string;
  title: string;
  description: string;
}> = [
  {
    key: "GENERAL",
    tab: "general",
    title: "Thông tin chung",
    description: "Thiết lập chung của nền tảng HeyRoom.",
  },
  {
    key: "INCIDENT",
    tab: "incidents",
    title: "Xử lý sự cố",
    description: "Thiết lập phân loại và vận hành sự cố.",
  },
  {
    key: "PAYMENT",
    tab: "payment",
    title: "Thanh toán",
    description: "Cấu hình nghiệp vụ thu tiền và đối soát.",
  },
  {
    key: "BILLING",
    tab: "billing",
    title: "Gói dịch vụ HeyRoom",
    description: "Định hướng FREE, PLUS và PRO; chưa phải cấu hình thu phí đang vận hành.",
  },
  {
    key: "BRAND",
    tab: "branding",
    title: "Thương hiệu",
    description: "Thông tin thương hiệu và hiển thị công khai.",
  },
];

export function SettingsTabs() {
  const { data, isLoading, isError } = useGetSystemConfigs(
    { page: 1, pageSize: 100 },
    { query: {} },
  );
  const configs: SystemConfig[] = data?.data?.rows ?? [];

  return (
    <Tabs defaultValue="general" className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">Chung</TabsTrigger>
        <TabsTrigger value="incidents">Sự cố</TabsTrigger>
        <TabsTrigger value="payment">Thanh toán</TabsTrigger>
        <TabsTrigger value="billing">Gói dịch vụ</TabsTrigger>
        <TabsTrigger value="branding">Thương hiệu</TabsTrigger>
      </TabsList>
      {groups.map((group) => {
        const groupConfigs = configs.filter((config) => config.config_group === group.key);
        return (
          <TabsContent key={group.key} value={group.tab}>
            <SystemConfigGroupPanel
              title={group.title}
              description={group.description}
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
