"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Bell } from "lucide-react";

/** Schedule option labels resolve via t() at render time (labelKey pattern). */
const overdueSchedule = [
  { day: 1, labelKey: "reminderSettings.scheduleImmediately" },
  { day: 3, labelKey: "reminderSettings.scheduleAfterDay" },
  { day: 7, labelKey: "reminderSettings.scheduleAfterDay" },
  { day: 14, labelKey: "reminderSettings.scheduleAfterDay" },
] as const;

export function PaymentRemindersSettings() {
  const t = useTranslations("billing");
  const channelOptions = [
    { value: "push", label: t("reminderSettings.channelOption.push") },
    { value: "email", label: t("reminderSettings.channelOption.email") },
    { value: "both", label: t("reminderSettings.channelOption.both") },
  ];
  const channelShortOptions = [
    { value: "push", label: t("reminderSettings.pushShort") },
    { value: "email", label: t("reminderSettings.channelOption.email") },
    { value: "both", label: t("reminderSettings.channelOption.both") },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-blue-500" />
            <CardTitle>{t("reminderSettings.beforeDueTitle")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <label className="w-40 shrink-0 text-sm text-gray-700">
                {t("reminderSettings.beforeDueLabel")}
              </label>
              <Input type="number" defaultValue="7" className="w-20" />
              <span className="text-sm text-gray-500">{t("reminderSettings.daysUnit")}</span>
            </div>
            <div className="flex items-center gap-3">
              <label className="w-40 shrink-0 text-sm text-gray-700">
                {t("reminderSettings.channelsLabel")}
              </label>
              <Select options={channelOptions} defaultValue="both" className="w-44" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                {t("reminderSettings.contentLabel")}
              </label>
              <textarea
                rows={3}
                defaultValue={t("reminderSettings.beforeDueTemplate")}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-gray-400">
                {t("reminderSettings.variablesHint")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-red-500" />
            <CardTitle>{t("reminderSettings.afterDueTitle")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="mb-3 text-sm font-medium text-gray-700">
                {t("reminderSettings.scheduleLabel")}
              </p>
              {overdueSchedule.map((r) => (
                <div
                  key={r.day}
                  className="flex items-center gap-3 border-b border-gray-200 py-2 last:border-0"
                >
                  <input type="checkbox" defaultChecked className="h-4 w-4 rounded" />
                  <span className="flex-1 text-sm text-gray-700">
                    {t(r.labelKey, { count: r.day })}
                  </span>
                  <Select options={channelShortOptions} defaultValue="both" className="w-32" />
                </div>
              ))}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                {t("reminderSettings.overdueContentLabel")}
              </label>
              <textarea
                rows={3}
                defaultValue={t("reminderSettings.overdueTemplate")}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>{t("reminderSettings.generalTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <label className="shrink-0 text-sm text-gray-700">
                {t("reminderSettings.dailySendTime")}
              </label>
              <Input type="time" defaultValue="08:00" className="w-32" />
            </div>
            <div className="flex items-center gap-3">
              <label className="shrink-0 text-sm text-gray-700">
                {t("reminderSettings.stopAfter")}
              </label>
              <Input type="number" defaultValue="30" className="w-20" />
              <span className="text-sm text-gray-500">{t("reminderSettings.daysUnit")}</span>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" defaultChecked className="h-4 w-4 rounded" />
              <label className="text-sm text-gray-700">
                {t("reminderSettings.weeklyReport")}
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
