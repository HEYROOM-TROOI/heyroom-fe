import Link from "next/link";
import { UserCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { IssueDetail } from "../_types";

interface Props {
  issue: IssueDetail;
  categoryLabel: Record<string, string>;
}

export function IssueDetailSidebar({ issue, categoryLabel }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin sự cố</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-4 text-sm">
            {[
              { label: "Phòng", value: `${issue.room} · ${issue.building}` },
              { label: "Tầng", value: issue.floor },
              { label: "Loại sự cố", value: categoryLabel[issue.category] ?? "—" },
              { label: "Ngày tạo", value: formatDate(issue.createdAt) },
              { label: "Cập nhật lần cuối", value: formatDateTime(issue.updatedAt) },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="font-medium text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Người báo sự cố</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex items-center gap-3">
            <Avatar name={issue.reporter.name} />
            <div>
              <Link
                href={`/tenants/${issue.reporter.id}`}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                {issue.reporter.name}
              </Link>
              <p className="text-xs text-gray-500">{issue.reporter.phone}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kỹ thuật viên phụ trách</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          {issue.assignee ? (
            <div className="flex items-center gap-3">
              <Avatar name={issue.assignee.name} />
              <div>
                <p className="text-sm font-semibold text-gray-900">{issue.assignee.name}</p>
                <p className="text-xs text-gray-500">{issue.assignee.phone}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-3">
              <p className="text-sm text-gray-400 italic">Chưa được phân công</p>
              <Button size="sm" leftIcon={<UserCheck className="h-4 w-4" />}>
                Phân công ngay
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
