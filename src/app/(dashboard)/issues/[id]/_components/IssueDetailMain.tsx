"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/utils";
import type { IssueDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  issue: IssueDetail;
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
  priorityConfig: Record<string, { label: string; variant: BadgeVariant }>;
  categoryLabel: Record<string, string>;
  nextStatusOptions: { value: string; label: string }[];
}

export function IssueDetailMain({
  issue,
  statusConfig,
  priorityConfig,
  categoryLabel,
  nextStatusOptions,
}: Props) {
  const [note, setNote] = useState("");
  const status = statusConfig[issue.status];
  const priority = priorityConfig[issue.priority];

  return (
    <div className="flex flex-col gap-6">
      {/* Details */}
      <Card>
        <CardContent className="pt-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Badge variant={status.variant} className="px-3 py-1 text-sm">
              {status.label}
            </Badge>
            <Badge variant={priority.variant}>{priority.label}</Badge>
            <span className="text-sm text-gray-500">
              {categoryLabel[issue.category] ?? issue.category}
            </span>
            <span className="text-sm text-gray-400">·</span>
            <span className="text-sm text-gray-500">{formatDateTime(issue.createdAt)}</span>
          </div>
          <p className="text-sm leading-relaxed text-gray-700">{issue.description}</p>

          {issue.images.length === 0 && (
            <p className="mt-4 text-xs text-gray-400 italic">Không có ảnh đính kèm</p>
          )}
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử xử lý</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-0">
            {issue.timeline.map((item, idx) => (
              <div key={item.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 ring-4 ring-white">
                    <div className="h-2 w-2 rounded-full bg-blue-600" />
                  </div>
                  {idx < issue.timeline.length - 1 && (
                    <div className="mt-1 w-px flex-1 bg-gray-200" style={{ minHeight: 28 }} />
                  )}
                </div>
                <div className="pb-6">
                  <p className="text-sm font-medium text-gray-900">{item.action}</p>
                  <p className="text-xs text-gray-500">
                    {item.actor} · {formatDateTime(item.time)}
                  </p>
                  {item.note && (
                    <p className="mt-1 rounded bg-gray-50 px-2 py-1 text-xs text-gray-600">
                      {item.note}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 flex flex-col gap-3 border-t border-gray-100 pt-4">
            <Textarea
              label="Thêm ghi chú"
              placeholder="Nhập ghi chú xử lý, kết quả kiểm tra..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
            <div className="flex items-center justify-end gap-2">
              <Select
                options={nextStatusOptions}
                placeholder="Cập nhật trạng thái..."
                className="w-52"
              />
              <Button disabled={!note.trim()}>Cập nhật</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
