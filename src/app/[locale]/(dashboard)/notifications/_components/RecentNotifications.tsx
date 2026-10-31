"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFormat } from "@/lib/i18n/use-format";
import type { RecentNotification } from "../_types";

interface Props {
  notifications: RecentNotification[];
}

/** Raw channel values are API data; labels resolve via t() at render time. */
const CHANNEL_LABEL_KEYS: Record<string, string> = {
  in_app: "channel.in_app",
  push: "channel.push",
  email: "channel.email",
  sms: "channel.sms",
  zalo: "channel.zalo",
};

export function RecentNotifications({ notifications }: Props) {
  const t = useTranslations("notifications");
  const fmt = useFormat();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t("recent.title")}</CardTitle>
          <Link href="/notifications/history">
            <Button variant="ghost" size="sm">
              {t("recent.viewAll")}
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Bell className="h-8 w-8 text-gray-300" />
            <p className="text-sm text-gray-500">{t("recent.empty")}</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-gray-100">
            {notifications.map((n) => {
              const channelKey = CHANNEL_LABEL_KEYS[n.channel];
              return (
                <div key={n.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-gray-900">{n.title}</p>
                      {!n.read_at && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">{n.body ?? ""}</p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {fmt.dateTime(n.created_at)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <Badge variant="secondary">{channelKey ? t(channelKey) : n.channel}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
