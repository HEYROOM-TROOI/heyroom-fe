"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Home, Mail, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createResidentDocument,
  issueTenantInvitation,
  listTenantInvitations,
  residentDocumentFileUrl,
  residentQueryKeys,
  useResident,
  useResidentDocuments,
  useResidentStays,
} from "@/lib/api/resident-domain";
import { uploadFile } from "@/api/endpoints/files";
import { useQueryClient } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { useGetRooms } from "@/api/endpoints/room";
import { useGetProperties } from "@/api/endpoints/property";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ResidenceRecordPanel } from "./_components/ResidenceRecordDialog";

const statusLabels = {
  ACTIVE: "Đang ở",
  INACTIVE: "Không hoạt động",
  PENDING_INVITE: "Chờ mời",
  MOVED_OUT: "Đã chuyển đi",
  ARCHIVED: "Lưu trữ",
} as const;

export default function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const resident = useResident(id);
  const stays = useResidentStays(id);
  const documents = useResidentDocuments(id);
  const queryClient = useQueryClient();
  const currentRole = useAuthStore((state) => state.user?.role);
  const canManageDocuments = currentRole === "admin" || currentRole === "owner";
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState("CCCD");
  const [documentName, setDocumentName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [inviting, setInviting] = useState(false);
  const [developmentLink, setDevelopmentLink] = useState("");
  const profile = resident.data?.data;
  const propertyId = selectedPropertyId || profile?.property_access?.[0]?.property_id || "";
  const propertyDirectory = useGetProperties(
    { page: 1, pageSize: 100, status: "ACTIVE" },
    { query: { enabled: canManageDocuments } },
  );
  const propertyNames = new Map(
    (propertyDirectory.data?.data?.rows ?? []).map((property) => [
      property.id,
      `${property.name}${property.address_line ? ` · ${property.address_line}` : ""}`,
    ]),
  );
  const availableRooms = useGetRooms(
    { page: 1, pageSize: 100, property_id: propertyId || undefined },
    { query: { enabled: Boolean(propertyId) && canManageDocuments } },
  );
  const invitations = useQuery({
    queryKey: ["resident-domain", "invitations", id, propertyId],
    queryFn: () => listTenantInvitations(id, propertyId),
    enabled: Boolean(propertyId) && canManageDocuments,
  });

  if (resident.isLoading)
    return (
      <div className="py-12">
        <Spinner />
      </div>
    );
  if (resident.isError || !profile)
    return (
      <div className="border-error-200 bg-error-50 text-error-700 rounded-xl border p-6 text-sm">
        Không thể tải hồ sơ cư dân.
      </div>
    );

  const activeStay = stays.data?.data?.find((stay) => stay.derived_status === "ACTIVE");
  const allStays = stays.data?.data ?? profile.stays ?? [];
  const allDocuments = documents.data?.data ?? profile.documents ?? [];
  const selectableRooms = (availableRooms.data?.data?.rows ?? []).filter(
    (room) => room.status !== "MAINTENANCE",
  );

  async function handleInvitation(replace = false) {
    if (!propertyId || !selectedRoomId) return;
    setDevelopmentLink("");
    setInviting(true);
    try {
      const result = await issueTenantInvitation(id, propertyId, selectedRoomId, replace);
      setDevelopmentLink(result.data?.dev_url ?? "");
      await invitations.refetch();
      toast.success(
        result.data?.dev_url
          ? "Đã tạo lời mời; có thể thử liên kết local bên dưới"
          : "Đã gửi hoặc xác nhận lời mời hiện có",
      );
    } catch (error) {
      toast.apiError(error, "Không thể gửi lời mời; kiểm tra email, phòng và dịch vụ email");
    } finally {
      setInviting(false);
    }
  }

  async function handleDocumentUpload() {
    if (!selectedFile) {
      toast.error("Chọn một file trước khi tải lên");
      return;
    }
    if (!propertyId) {
      toast.error("Chọn khu nhà của hồ sơ trước khi tải tài liệu");
      return;
    }
    if (
      !["application/pdf", "image/jpeg", "image/png"].includes(selectedFile.type) ||
      selectedFile.size > 15 * 1024 * 1024
    ) {
      toast.error("Chỉ nhận PDF, JPG, PNG tối đa 15 MB");
      return;
    }
    if (documentType === "CONTRACT_SCAN" && selectedFile.type !== "application/pdf") {
      toast.error("Bản hợp đồng ký giấy phải là PDF");
      return;
    }
    setIsUploading(true);
    try {
      const uploaded = await uploadFile({
        file: selectedFile,
        title: documentName || selectedFile.name,
        is_library: false,
      });
      const fileId = uploaded.data?.id;
      if (!fileId) throw new Error("Upload không trả về file ID");
      await createResidentDocument(id, {
        property_id: propertyId,
        file_id: fileId,
        document_type: documentType as "CCCD" | "PASSPORT" | "CONTRACT_SCAN" | "OTHER",
        document_name: documentName || selectedFile.name,
      });
      await queryClient.invalidateQueries({ queryKey: residentQueryKeys.documents(id) });
      await queryClient.invalidateQueries({ queryKey: residentQueryKeys.detail(id) });
      setSelectedFile(null);
      setDocumentName("");
      toast.success("Đã tải lên và liên kết tài liệu");
    } catch (error) {
      toast.apiError(
        error,
        "Không thể tải tài liệu. File phải qua pipeline kiểm tra an toàn.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={profile.full_name}
        description="Hồ sơ cư dân và lịch sử lưu trú"
        actions={
          <Link href="/tenants">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="text-brand-500 h-5 w-5" />
              Thông tin cá nhân
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-gray-500">Họ và tên</dt>
                <dd className="font-medium">{profile.full_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Trạng thái</dt>
                <dd>
                  <Badge variant={profile.status === "ACTIVE" ? "success" : "default"}>
                    {statusLabels[profile.status]}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Email</dt>
                <dd>{profile.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Số điện thoại</dt>
                <dd>{profile.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">CCCD / Hộ chiếu</dt>
                <dd className="font-mono">{profile.id_number ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Ngày sinh</dt>
                <dd>{profile.date_of_birth ?? "—"}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="text-brand-500 h-5 w-5" />
              Quyền truy cập
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {profile.property_access?.length ? (
                profile.property_access.map((access) => (
                  <div
                    key={access.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                  >
                    <div>
                      <p className="font-mono text-xs">{access.property_id.slice(0, 8)}…</p>
                      <p className="text-xs text-gray-500">
                        {access.started_at
                          ? `Từ ${new Date(access.started_at).toLocaleDateString("vi-VN")}`
                          : "Chưa bắt đầu"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        access.status === "ACTIVE"
                          ? "success"
                          : access.status === "PENDING"
                            ? "warning"
                            : "default"
                      }
                    >
                      {access.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">Không có scope property.</p>
              )}
              {activeStay && (
                <p className="bg-brand-50 text-brand-700 rounded-lg p-3 text-sm">
                  Đang có lưu trú tại phòng{" "}
                  <span className="font-mono">{activeStay.room_id.slice(0, 8)}…</span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      {canManageDocuments && !profile.user_id && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="text-brand-500 h-5 w-5" />
              Mời người thuê hoàn tất hồ sơ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-gray-600">
              Luồng này chỉ dùng khi chủ trọ tự nhập một người thuê chưa có tài khoản HeyRoom.
              Lời mời được gửi tới {profile.email ?? "email chưa có"} để liên kết tài khoản;
              sau đó chủ trọ vẫn phải tạo và gửi hợp đồng để người thuê xác nhận.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Khu nhà"
                value={propertyId}
                onValueChange={(value) => {
                  setSelectedPropertyId(value);
                  setSelectedRoomId("");
                  setDevelopmentLink("");
                }}
                options={(profile.property_access ?? []).map((access) => ({
                  value: access.property_id,
                  label:
                    propertyNames.get(access.property_id) ??
                    `Khu nhà ${access.property_id.slice(0, 8)}…`,
                }))}
              />
              <Select
                label="Phòng thuê nguyên phòng"
                placeholder="Chọn phòng cho lời mời"
                value={selectedRoomId}
                onValueChange={(value) => {
                  setSelectedRoomId(value);
                  setDevelopmentLink("");
                }}
                options={selectableRooms.map((room) => ({
                  value: room.id,
                  label: `${room.name} · ${room.code}`,
                }))}
                disabled={availableRooms.isLoading || selectableRooms.length === 0}
              />
            </div>
            {selectableRooms.length === 0 && (
              <p className="text-sm text-amber-700">
                Khu nhà chưa có phòng phù hợp; hãy tạo phòng trước. Lưu trú sẽ được ghi nhận
                sau khi hợp đồng được kích hoạt.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={() => void handleInvitation()}
                loading={inviting}
                disabled={
                  !profile.email ||
                  !selectedRoomId ||
                  Boolean(invitations.data?.data?.[0]?.accepted_at)
                }
              >
                Gửi lời mời
              </Button>
              {invitations.data?.data?.[0] && !invitations.data.data[0].accepted_at && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleInvitation(true)}
                  disabled={!selectedRoomId || inviting}
                >
                  Cấp lại link
                </Button>
              )}
              <span className="text-sm text-gray-600">
                {invitations.isLoading
                  ? "Đang kiểm tra lời mời…"
                  : invitations.isError
                    ? "Không tải được lịch sử lời mời."
                    : invitations.data?.data?.[0]?.accepted_at
                      ? "Người thuê đã nhận lời mời; chờ hồ sơ và hợp đồng được Owner hoàn tất."
                      : invitations.data?.data?.[0]
                        ? `Lời mời ${new Date(invitations.data.data[0].expires_at) <= new Date() ? "đã hết hạn" : invitations.data.data[0].delivery_status.toLowerCase()} · hạn ${new Date(invitations.data.data[0].expires_at).toLocaleString("vi-VN")}`
                        : "Chưa gửi lời mời"}
              </span>
            </div>
            {developmentLink && (
              <Input
                label="Liên kết thử nghiệm local (không dùng khi deploy)"
                value={developmentLink}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
              />
            )}
            <p className="text-xs leading-5 text-gray-500">
              Sau khi người thuê nhận lời mời, liên kết bản CCCD/hộ chiếu đã kiểm tra ở mục tài
              liệu và tải PDF hợp đồng ký giấy trong{" "}
              <Link href="/contracts" className="font-medium underline">
                Quản lý hợp đồng
              </Link>
              . Chỉ kích hoạt khi Owner đã đối chiếu giấy tờ; hệ thống mở quyền và ghi nhận
              ngày lưu trú cùng giao dịch kích hoạt.
            </p>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="text-brand-500 h-5 w-5" />
            Lịch sử lưu trú
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allStays.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Phòng</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Nhận phòng</TableHead>
                  <TableHead>Trả phòng</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allStays.map((stay) => (
                  <TableRow key={stay.id}>
                    <TableCell className="font-mono text-xs">{stay.room_id}</TableCell>
                    <TableCell>{stay.stay_type}</TableCell>
                    <TableCell>{new Date(stay.move_in_at).toLocaleString("vi-VN")}</TableCell>
                    <TableCell>
                      {stay.move_out_at
                        ? new Date(stay.move_out_at).toLocaleString("vi-VN")
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={stay.derived_status === "ACTIVE" ? "success" : "default"}
                      >
                        {stay.derived_status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-gray-500">
              Chưa có bản ghi lưu trú. Lịch sử này độc lập với hồ sơ cư trú.
            </p>
          )}
        </CardContent>
      </Card>
      {canManageDocuments && (
        <Card>
          <CardContent className="pt-6">
            <ResidenceRecordPanel residentId={id} />
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="text-brand-500 h-5 w-5" />
            Tài liệu hồ sơ
          </CardTitle>
        </CardHeader>
        <CardContent>
          {canManageDocuments && (
            <div className="border-brand-200 bg-brand-50/40 mb-5 grid gap-3 rounded-xl border border-dashed p-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
              <Input
                label="Tên tài liệu"
                placeholder="CCCD mặt trước"
                value={documentName}
                onChange={(event) => setDocumentName(event.target.value)}
              />
              <Select
                label="Loại"
                options={[
                  { value: "CCCD", label: "CCCD" },
                  { value: "PASSPORT", label: "Hộ chiếu" },
                  { value: "CONTRACT_SCAN", label: "Scan hợp đồng" },
                  { value: "OTHER", label: "Khác" },
                ]}
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value)}
              />
              <div>
                <label
                  htmlFor="resident-document-file"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]"
                >
                  File
                </label>
                <input
                  id="resident-document-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  className="block h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs"
                />
              </div>
              <Button
                type="button"
                onClick={() => void handleDocumentUpload()}
                loading={isUploading}
              >
                Tải lên
              </Button>
            </div>
          )}
          {allDocuments.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loại</TableHead>
                  <TableHead>Tên tài liệu</TableHead>
                  <TableHead>Ngày cấp</TableHead>
                  <TableHead>Hết hạn</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allDocuments.map((document) => (
                  <TableRow key={document.id}>
                    <TableCell>{document.document_type}</TableCell>
                    <TableCell>
                      <a
                        href={residentDocumentFileUrl(document.file_id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-700 font-medium underline underline-offset-2"
                      >
                        {document.document_name ?? "Tải tài liệu"}
                      </a>
                    </TableCell>
                    <TableCell>{document.issued_date ?? "—"}</TableCell>
                    <TableCell>{document.expiry_date ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={document.verified_at ? "success" : "warning"}>
                        {document.verified_at ? "Đã xác minh" : "Chờ xác minh"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-gray-500">Chưa có tài liệu được liên kết.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
