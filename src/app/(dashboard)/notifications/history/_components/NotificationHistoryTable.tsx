import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import type { NotificationHistoryItem } from "../_types";

interface Props {
  items: NotificationHistoryItem[];
  channelLabel: Record<string, string>;
  page: number;
  onPageChange: (page: number) => void;
}

export function NotificationHistoryTable({ items, channelLabel, page, onPageChange }: Props) {
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tiêu đề</TableHead>
            <TableHead>Đối tượng</TableHead>
            <TableHead>Kênh</TableHead>
            <TableHead className="text-right">Đã gửi</TableHead>
            <TableHead className="text-right">Đã đọc</TableHead>
            <TableHead className="text-right">Lỗi</TableHead>
            <TableHead>Thời gian</TableHead>
            <TableHead>Trạng thái</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((n) => (
            <TableRow key={n.id}>
              <TableCell className="max-w-xs">
                <p className="truncate font-medium text-gray-900">{n.title}</p>
              </TableCell>
              <TableCell className="text-sm text-gray-600">{n.target}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {n.channels.map((c) => (
                    <span
                      key={c}
                      className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600"
                    >
                      {channelLabel[c] ?? c}
                    </span>
                  ))}
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">{n.sent}</TableCell>
              <TableCell className="text-right">
                {n.sent > 0 ? (
                  <span className="text-green-600">
                    {n.read} ({Math.round((n.read / n.sent) * 100)}%)
                  </span>
                ) : (
                  "—"
                )}
              </TableCell>
              <TableCell className="text-right">
                {n.failed > 0 ? (
                  <span className="text-red-600">{n.failed}</span>
                ) : (
                  <span className="text-gray-400">0</span>
                )}
              </TableCell>
              <TableCell className="text-sm text-gray-500">{n.sentAt}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    n.status === "sent"
                      ? "success"
                      : n.status === "scheduled"
                        ? "warning"
                        : "danger"
                  }
                >
                  {n.status === "sent"
                    ? "Đã gửi"
                    : n.status === "scheduled"
                      ? "Lên lịch"
                      : "Lỗi"}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination
        meta={{ page, pageSize: 20, total: items.length, totalPages: 1 }}
        onPageChange={onPageChange}
      />
    </>
  );
}
