import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Calendar,
  Shield,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Spinner } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDate } from "@/lib/utils";
import {
  useGetResidentById,
  useGetResidents,
  useGetResidentDocuments,
  useUpdateResidentDocumentAdmin,
} from "@/api/endpoints/residents";
import { useBatchLink } from "@/api/endpoints/files";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/utils/toast";
import { queryKeys } from "@/lib/query/keys";
import type { TenantDetail, Roommate } from "../_types";
import { DocumentUploadDialog } from "./DocumentUploadDialog";
import { ContractsTab } from "./ContractsTab";
import { EntityChangeHistory } from "./EntityChangeHistory";
import { ResidenceRecordPanel } from "./ResidenceRecordDialog";
import { RoommateRequestsTab } from "./RoommateRequestsTab";
import type { ResidentDocumentItem, DocumentStatus } from "../_types";

function DocumentStatusBadge({ status }: { status?: DocumentStatus }) {
  if (!status || status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-50 px-2 py-0.5 text-xs font-medium text-yellow-700 ring-1 ring-yellow-200">
        <Clock className="h-3 w-3" />
        Đang chờ duyệt
      </span>
    );
  }
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-green-200">
        <CheckCircle2 className="h-3 w-3" />
        Đã duyệt
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ring-1 ring-red-200">
      <XCircle className="h-3 w-3" />
      Bị từ chối
    </span>
  );
}

interface InfoRowProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

function InfoRow({ icon: Icon, label, value }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100">
        <Icon className="h-3.5 w-3.5 text-gray-500" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  );
}

interface TenantTabsProps {
  tenant: TenantDetail;
}

export function TenantTabs({ tenant }: TenantTabsProps) {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({});
  const [reviewingDocId, setReviewingDocId] = useState<string | null>(null);
  // Confirm dialog state — MD yêu cầu confirm trước khi approve/reject
  const [confirmAction, setConfirmAction] = useState<{
    docId: string;
    action: "approved" | "rejected";
  } | null>(null);
  const queryClient = useQueryClient();
  const { data: residentData } = useGetResidentById(tenant.id);
  // API returns residences array (plural) instead of residence (singular)
  const roomId = (
    residentData?.data as unknown as { residences?: Array<{ room_id?: string | null }> }
  )?.residences?.[0]?.room_id;

  const documentsQuery = useGetResidentDocuments(tenant.id, {
    page: 1,
    pageSize: 100,
  });

  const documentsData = documentsQuery.data as unknown as {
    data?: {
      rows?: ResidentDocumentItem[];
      count?: number;
    };
  };
  const documentsLoading = documentsQuery.isLoading;

  const updateDocumentMutation = useUpdateResidentDocumentAdmin({
    mutation: {
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: queryKeys.residents.documents(tenant.id),
        });
        setReviewingDocId(null);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật trạng thái giấy tờ");
        setReviewingDocId(null);
      },
    },
  });

  // Mở confirm modal thay vì gọi API trực tiếp (theo MD)
  const handleApprove = (docId: string) => {
    setConfirmAction({ docId, action: "approved" });
  };

  const handleReject = (docId: string) => {
    setConfirmAction({ docId, action: "rejected" });
  };

  // Gọi API sau khi user confirm
  const handleConfirmReview = async () => {
    if (!confirmAction) return;
    setReviewingDocId(confirmAction.docId);
    setConfirmAction(null);
    try {
      await updateDocumentMutation.mutateAsync({
        documentId: confirmAction.docId,
        data: { status: confirmAction.action },
      });
      toast.success(
        confirmAction.action === "approved"
          ? "Đã duyệt giấy tờ thành công"
          : "Đã từ chối giấy tờ",
      );
    } catch {
      // handled in onError
    }
  };

  const batchLinkMutation = useBatchLink();
  useEffect(() => {
    const fetchDocumentUrls = async () => {
      if (!documentsData?.data?.rows || documentsData.data.rows.length === 0) {
        return;
      }
      const fileIds = documentsData.data.rows.map((doc) => doc.file_id);
      try {
        const response = await batchLinkMutation.mutateAsync({
          data: {
            file_ids: fileIds,
            mode: "view",
          },
        });

        if (response.data) {
          const urlMap: Record<string, string> = {};
          response.data.forEach((item) => {
            if (item.fallback_endpoint) {
              urlMap[item.file_id] = item.fallback_endpoint;
            }
          });
          setDocumentUrls(urlMap);
        }
      } catch (error) {
        console.error("Error fetching document URLs:", error);
      }
    };

    fetchDocumentUrls();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentsData]);

  const { data: roommatesData, isLoading: roommatesLoading } = useGetResidents(
    roomId
      ? {
          filters: `deleted_at==null,residence.room_id==${roomId}`,
          page: 1,
          pageSize: 100,
        }
      : undefined,
    {
      query: {
        enabled: !!roomId,
      },
    },
  );

  const roommates: Roommate[] = useMemo(() => {
    if (!roommatesData?.data?.rows) return [];

    return roommatesData.data.rows
      .filter((r) => r.id !== tenant.id)
      .map((r) => ({
        id: r.id,
        name: r.full_name,
        phone: r.phone || "-",
        bed: r.residence?.bed_name || r.residence?.bed_code || "-",
      }));
  }, [roommatesData, tenant.id]);

  return (
    <>
      <Tabs defaultValue="personal">
        <TabsList>
          <TabsTrigger value="personal">Thông tin cá nhân</TabsTrigger>
          <TabsTrigger value="contract">Hợp đồng</TabsTrigger>
          <TabsTrigger value="residence">Cư trú</TabsTrigger>
          <TabsTrigger value="roommates">Người ở cùng</TabsTrigger>
          <TabsTrigger value="roommate-requests">Yêu cầu ở cùng</TabsTrigger>
          <TabsTrigger value="documents">Giấy tờ</TabsTrigger>
          <TabsTrigger value="history">Lịch sử</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="mt-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin cơ bản</CardTitle>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="flex flex-col gap-4">
                  <InfoRow icon={User} label="Họ và tên" value={tenant.fullName} />
                  <InfoRow
                    icon={Calendar}
                    label="Ngày sinh"
                    value={formatDate(tenant.dateOfBirth)}
                  />
                  <InfoRow icon={Shield} label="CCCD / CMND" value={tenant.nationalId} />
                  <InfoRow icon={Phone} label="Số điện thoại" value={tenant.phone} />
                  <InfoRow icon={Mail} label="Email" value={tenant.email} />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Liên hệ khẩn cấp</CardTitle>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="flex flex-col gap-4">
                  <InfoRow icon={User} label="Họ tên" value={tenant.emergencyContact.name} />
                  <InfoRow
                    icon={Phone}
                    label="Số điện thoại"
                    value={tenant.emergencyContact.phone}
                  />
                  <InfoRow
                    icon={Shield}
                    label="Quan hệ"
                    value={tenant.emergencyContact.relationship}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="contract" className="mt-4">
          <ContractsTab tenantId={tenant.id} />
        </TabsContent>

        <TabsContent value="residence" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Thông tin cư trú</CardTitle>
                <Badge variant="secondary">{tenant.residences.length || 1} chỗ ở</Badge>
              </div>
            </CardHeader>
            <CardContent className="mt-4">
              {tenant.residences.length > 0 ? (
                <div className="space-y-4">
                  {tenant.residences.map((residence, index) => {
                    if (!residence) return null;
                    return (
                      <div
                        key={
                          residence.bed_id ||
                          residence.room_id ||
                          `${residence.apartment_id}-${index}`
                        }
                        className="rounded-xl border border-gray-200 p-4"
                      >
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-gray-900">
                            Cư trú #{index + 1}
                          </p>
                          <Badge variant="secondary">
                            {residence.bed_name || residence.bed_code || "Chưa có giường"}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <InfoRow
                            icon={MapPin}
                            label="Tòa nhà"
                            value={residence.building_name || residence.building_code || "-"}
                          />
                          <InfoRow
                            icon={MapPin}
                            label="Căn hộ / Phòng"
                            value={residence.apartment_name || residence.apartment_code || "-"}
                          />
                          <InfoRow
                            icon={MapPin}
                            label="Phòng"
                            value={residence.room_name || residence.room_code || "-"}
                          />
                          <InfoRow
                            icon={MapPin}
                            label="Giường"
                            value={residence.bed_name || residence.bed_code || "-"}
                          />
                          <InfoRow
                            icon={Calendar}
                            label="Ngày vào ở"
                            value={formatDate(residence.move_in_at || "")}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoRow icon={MapPin} label="Tòa nhà" value={tenant.building} />
                  <InfoRow icon={MapPin} label="Căn hộ / Phòng" value={tenant.apartment} />
                  <InfoRow icon={MapPin} label="Phòng" value={tenant.room} />
                  <InfoRow icon={MapPin} label="Giường" value={tenant.bed} />
                  <InfoRow
                    icon={Calendar}
                    label="Ngày vào ở"
                    value={formatDate(tenant.checkInDate)}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Hồ sơ cư trú (residence record) */}
          <Card className="mt-4">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Hồ sơ cư trú</CardTitle>
                {(() => {
                  const record = (
                    residentData?.data as unknown as {
                      residence_record?: { status?: string } | null;
                    }
                  )?.residence_record;
                  const recordStatus = record?.status || "not_registered";
                  const statusLabel: Record<string, string> = {
                    not_registered: "Chưa đăng ký",
                    in_progress: "Đang xử lý",
                    returned: "Bị trả về",
                    registered: "Đã có tạm trú",
                    expiring_soon: "Sắp hết hạn",
                    expired: "Hết hạn",
                    pending_deletion: "Cần xóa tạm trú",
                    deleted: "Đã xóa tạm trú",
                  };
                  const statusVariant: Record<
                    string,
                    "default" | "warning" | "success" | "danger" | "secondary"
                  > = {
                    not_registered: "secondary",
                    in_progress: "warning",
                    returned: "danger",
                    registered: "success",
                    expiring_soon: "warning",
                    expired: "danger",
                    pending_deletion: "warning",
                    deleted: "secondary",
                  };
                  return (
                    <Badge variant={statusVariant[recordStatus] || "default"}>
                      {statusLabel[recordStatus] || recordStatus}
                    </Badge>
                  );
                })()}
              </div>
            </CardHeader>
            <CardContent className="mt-4">
              <ResidenceRecordPanel residentId={tenant.id} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roommates" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Người ở cùng phòng</CardTitle>
                <Badge variant="secondary">{roommates.length} người</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {roommatesLoading ? (
                <div className="relative py-8">
                  <Spinner />
                </div>
              ) : roommates.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <p className="text-sm text-gray-500">Không có người ở cùng phòng</p>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-gray-100">
                  {roommates.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 py-3">
                      <Avatar name={r.name} size="sm" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{r.name}</p>
                        <p className="text-xs text-gray-500">
                          {r.phone} · {r.bed}
                        </p>
                      </div>
                      <Link href={`/tenants/${r.id}`}>
                        <Button variant="ghost" size="sm">
                          Xem hồ sơ
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roommate-requests" className="mt-4">
          <RoommateRequestsTab residentId={tenant.id} />
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          {/* Vehicle count summary */}
          {(() => {
            const approvedVehicleDocs =
              documentsData?.data?.rows?.filter(
                (doc) =>
                  doc.status === "approved" &&
                  (doc.document_type === "bicycle" ||
                    doc.document_type === "motorcycle" ||
                    doc.document_type === "car"),
              ) || [];
            if (approvedVehicleDocs.length === 0) return null;
            const counts = {
              bicycle: approvedVehicleDocs.filter((d) => d.document_type === "bicycle").length,
              motorcycle: approvedVehicleDocs.filter((d) => d.document_type === "motorcycle")
                .length,
              car: approvedVehicleDocs.filter((d) => d.document_type === "car").length,
            };
            return (
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle className="text-sm">Số lượng xe đã duyệt</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-4">
                  {counts.bicycle > 0 && (
                    <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                      <span className="text-lg">🚲</span>
                      <span className="text-sm font-medium">Xe đạp: {counts.bicycle}</span>
                    </div>
                  )}
                  {counts.motorcycle > 0 && (
                    <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                      <span className="text-lg">🏍️</span>
                      <span className="text-sm font-medium">Xe máy: {counts.motorcycle}</span>
                    </div>
                  )}
                  {counts.car > 0 && (
                    <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                      <span className="text-lg">🚗</span>
                      <span className="text-sm font-medium">Ô tô: {counts.car}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })()}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Giấy tờ đính kèm</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setUploadDialogOpen(true)}>
                  Upload thêm
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {documentsLoading ? (
                <div className="relative py-12">
                  <Spinner />
                </div>
              ) : !documentsData?.data?.rows || documentsData.data.rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Shield className="h-12 w-12 text-gray-300" />
                  <p className="mt-2 text-sm text-gray-500">Chưa có giấy tờ nào</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setUploadDialogOpen(true)}
                  >
                    Upload giấy tờ
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {documentsData.data.rows.map((doc) => {
                    const imageUrl = documentUrls[doc.file_id];
                    const isReviewing =
                      reviewingDocId === doc.id && updateDocumentMutation.isPending;

                    return (
                      <div
                        key={doc.id}
                        className="flex items-start gap-4 rounded-xl border border-gray-200 p-4 transition-colors hover:border-gray-300 hover:bg-gray-50"
                      >
                        {/* Thumbnail */}
                        <a
                          href={imageUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
                        >
                          {imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imageUrl}
                              alt={doc.document_name || doc.document_type}
                              className="h-full w-full object-cover transition-transform group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <FileText className="m-auto mt-5 h-8 w-8 text-gray-400" />
                          )}
                          <ExternalLink className="absolute top-1 right-1 h-3 w-3 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100" />
                        </a>

                        {/* Info */}
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">
                              {doc.document_name || doc.document_type}
                            </span>
                            {doc.is_primary && (
                              <Badge variant="secondary" className="text-xs">
                                Chính
                              </Badge>
                            )}
                            <DocumentStatusBadge status={doc.status} />
                          </div>

                          <p className="text-xs text-gray-500">
                            Loại: <span className="font-medium">{doc.document_type}</span>
                            {" · "}
                            Ngày upload:{" "}
                            <span className="font-medium">{formatDate(doc.created_at)}</span>
                          </p>

                          {doc.description && (
                            <p className="text-xs text-gray-500 italic">{doc.description}</p>
                          )}

                          {/* verified info */}
                          {doc.status === "approved" && doc.verified_at && (
                            <p className="text-xs text-green-600">
                              Duyệt lúc {formatDate(doc.verified_at)}
                            </p>
                          )}
                        </div>

                        {/* Admin actions */}
                        {(!doc.status || doc.status === "pending") && (
                          <div className="flex shrink-0 items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 border-green-200 text-green-700 hover:border-green-300 hover:bg-green-50"
                              disabled={isReviewing}
                              onClick={() => handleApprove(doc.id)}
                            >
                              {isReviewing ? (
                                <Spinner />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Duyệt
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                              disabled={isReviewing}
                              onClick={() => handleReject(doc.id)}
                            >
                              {isReviewing ? <Spinner /> : <XCircle className="h-3.5 w-3.5" />}
                              Từ chối
                            </Button>
                          </div>
                        )}

                        {doc.status === "rejected" && (
                          <div className="flex shrink-0 items-center">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 border-green-200 text-green-700 hover:border-green-300 hover:bg-green-50"
                              disabled={isReviewing}
                              onClick={() => handleApprove(doc.id)}
                            >
                              {isReviewing ? (
                                <Spinner />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Duyệt lại
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <DocumentUploadDialog
            open={uploadDialogOpen}
            onOpenChange={setUploadDialogOpen}
            residentId={tenant.id}
          />

          {/* Confirm modal trước khi approve/reject — theo MD */}
          <ConfirmDialog
            open={!!confirmAction}
            onOpenChange={(open) => !open && setConfirmAction(null)}
            variant={confirmAction?.action === "approved" ? "edit" : "delete"}
            title={
              confirmAction?.action === "approved"
                ? "Xác nhận duyệt giấy tờ"
                : "Xác nhận từ chối giấy tờ"
            }
            description={
              confirmAction?.action === "approved"
                ? "Bạn có chắc chắn muốn duyệt giấy tờ này? Thao tác này sẽ cập nhật trạng thái sang 'Đã duyệt'."
                : "Bạn có chắc chắn muốn từ chối giấy tờ này? Cư dân sẽ cần upload lại giấy tờ mới."
            }
            confirmLabel={confirmAction?.action === "approved" ? "Duyệt" : "Từ chối"}
            isLoading={updateDocumentMutation.isPending}
            onConfirm={handleConfirmReview}
          />
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <EntityChangeHistory entityType="Resident" entityId={tenant.id} />
        </TabsContent>
      </Tabs>
    </>
  );
}
