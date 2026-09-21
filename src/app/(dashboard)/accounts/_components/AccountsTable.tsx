import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";
import type { UserRoleRow } from "../_types";

interface Props {
  rows: UserRoleRow[];
  onDelete: (id: string) => void;
}

export function AccountsTable({ rows, onDelete }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nhân sự</TableHead>
          <TableHead>Quyền</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead>Ngày gán</TableHead>
          <TableHead>Ngày tạo</TableHead>
          <TableHead className="w-24" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar name={row.userName} size="sm" />
                <div>
                  <p className="font-medium text-gray-900">{row.userName}</p>
                  <p className="text-xs text-gray-500">{row.userEmail}</p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="info">{row.roleName}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant={row.status === "active" ? "success" : "default"}>
                {row.status === "active" ? "Đang hoạt động" : "Vô hiệu"}
              </Badge>
            </TableCell>
            <TableCell className="text-sm text-gray-600">
              {row.assigned_at ? formatDateTime(row.assigned_at) : "—"}
            </TableCell>
            <TableCell className="text-sm text-gray-600">
              {row.created_at ? formatDateTime(row.created_at) : "—"}
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  title="Thu hồi quyền"
                  onClick={() => onDelete(row.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
