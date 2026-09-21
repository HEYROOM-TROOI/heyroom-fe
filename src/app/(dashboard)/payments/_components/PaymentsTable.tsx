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
import { formatCurrency } from "@/lib/utils";
import type { Payment } from "../_types";

interface Props {
  payments: Payment[];
  methodLabel: Record<string, string>;
  page: number;
  onPageChange: (page: number) => void;
}

export function PaymentsTable({ payments, methodLabel, page, onPageChange }: Props) {
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mã GD</TableHead>
            <TableHead>Cư dân</TableHead>
            <TableHead>Hóa đơn</TableHead>
            <TableHead>Hình thức</TableHead>
            <TableHead>Thời gian</TableHead>
            <TableHead className="text-right">Số tiền</TableHead>
            <TableHead>Trạng thái</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="font-mono text-xs">{p.txId}</TableCell>
              <TableCell>
                <p className="font-medium text-gray-900">{p.tenant}</p>
                <p className="text-xs text-gray-500">Phòng {p.room}</p>
              </TableCell>
              <TableCell className="font-mono text-xs text-blue-600">
                {p.invoiceNumber}
              </TableCell>
              <TableCell>{methodLabel[p.method] ?? p.method}</TableCell>
              <TableCell className="text-sm text-gray-600">{p.paidAt}</TableCell>
              <TableCell className="text-right font-semibold">
                {formatCurrency(p.amount)}
              </TableCell>
              <TableCell>
                <Badge variant={p.status === "success" ? "success" : "danger"}>
                  {p.status === "success" ? "Thành công" : "Thất bại"}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination
        meta={{ page, pageSize: 20, total: payments.length, totalPages: 1 }}
        onPageChange={onPageChange}
      />
    </>
  );
}
