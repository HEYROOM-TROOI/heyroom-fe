"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui";
import { useGetIncidentTypeById } from "@/api/endpoints/incident-types";

interface IncidentTypeDetailDialogProps {
  incidentTypeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IncidentTypeDetailDialog({
  incidentTypeId,
  open,
  onOpenChange,
}: IncidentTypeDetailDialogProps) {
  const { data, isLoading } = useGetIncidentTypeById(incidentTypeId, {
    query: {
      enabled: open && !!incidentTypeId,
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Chi tiết loại sự cố"
        description="Thông tin chi tiết về loại sự cố"
      >
        {isLoading ? (
          <div className="relative py-12">
            <Spinner />
          </div>
        ) : data?.data ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Tên loại sự cố</label>
              <p className="mt-1 text-gray-900">{data.data.name}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Mô tả</label>
              <p className="mt-1 text-gray-600">{data.data.description || "-"}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Ngày tạo</label>
                <p className="mt-1 text-gray-600">
                  {new Date(data.data.created_at).toLocaleString("vi-VN")}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Cập nhật lần cuối</label>
                <p className="mt-1 text-gray-600">
                  {data.data.updated_at
                    ? new Date(data.data.updated_at).toLocaleString("vi-VN")
                    : "-"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-gray-500">Không tìm thấy dữ liệu</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
