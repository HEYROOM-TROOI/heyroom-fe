import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import type { RecentNotification } from "../_types";

interface Props {
  notifications: RecentNotification[];
}

const CHANNEL_LABELS: Record<string, string> = {
  in_app: "In-app",
  push: "Push",
  email: "Email",
  sms: "SMS",
  zalo: "Zalo",
};

export function RecentNotifications({ notifications }: Props) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Thông báo gần đây</CardTitle>
          <Link href="/notifications/history">
            <Button variant="ghost" size="sm">
              Xem tất cả
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Bell className="h-8 w-8 text-gray-300" />
            <p className="text-sm text-gray-500">Chưa có thông báo nào</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-gray-100">
            {notifications.map((n) => (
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
                    {formatDateTime(n.created_at)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <Badge variant="secondary">{CHANNEL_LABELS[n.channel] ?? n.channel}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
