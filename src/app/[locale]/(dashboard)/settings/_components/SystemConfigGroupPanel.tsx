"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFormat } from "@/lib/i18n/use-format";
import type { SystemConfig } from "@/api/models";

interface SystemConfigGroupPanelProps {
  title: string;
  description: string;
  configs: SystemConfig[];
  isLoading: boolean;
  isError: boolean;
}

export function SystemConfigGroupPanel({
  title,
  description,
  configs,
  isLoading,
  isError,
}: SystemConfigGroupPanelProps) {
  const t = useTranslations("content");
  const fmt = useFormat();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-muted-foreground text-sm">{description}</p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3" aria-label={t("settings.panel.loading")}>
            <div className="bg-muted h-14 animate-pulse rounded-md" />
            <div className="bg-muted h-14 animate-pulse rounded-md" />
          </div>
        ) : isError ? (
          <p className="text-destructive text-sm" role="alert">
            {t("settings.panel.loadError")}
          </p>
        ) : configs.length === 0 ? (
          <div className="text-muted-foreground rounded-md border border-dashed p-5 text-sm">
            {t("settings.panel.empty")}
          </div>
        ) : (
          <ul className="divide-y rounded-md border">
            {configs.map((config) => (
              <li
                key={config.id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium break-all">{config.config_key}</p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {config.description || t("settings.panel.noDescription")}
                  </p>
                  <p className="text-muted-foreground mt-2 text-xs">
                    {t("settings.panel.updatedAt", { date: fmt.dateTime(config.updated_at) })}
                  </p>
                </div>
                <span
                  className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    config.is_active
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {config.is_active
                    ? t("settings.panel.active")
                    : t("settings.panel.inactive")}
                </span>
              </li>
            ))}
          </ul>
        )}
        {configs.length > 0 && !isLoading && !isError ? (
          <p className="text-muted-foreground mt-3 text-xs">
            {t("settings.panel.hiddenValuesNote")}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
