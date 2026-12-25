"use client";

import { use, useState } from "react";
import { ArrowLeft, FileText, Home, Mail, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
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
import { Link } from "@/i18n/navigation";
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
import { uploadMultipleFiles } from "@/api/endpoints/files";
import { useQueryClient } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { useGetRooms } from "@/api/endpoints/room";
import { useGetProperties } from "@/api/endpoints/property";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useFormat } from "@/lib/i18n/use-format";
import { TenantRating } from "@/components/reviews/TenantRating";
import { ResidenceRecordPanel } from "./_components/ResidenceRecordDialog";

const statusLabelKeys: Record<string, string> = {
  ACTIVE: "detail.statuses.ACTIVE",
  INACTIVE: "detail.statuses.INACTIVE",
  PENDING_INVITE: "detail.statuses.PENDING_INVITE",
  MOVED_OUT: "detail.statuses.MOVED_OUT",
  ARCHIVED: "detail.statuses.ARCHIVED",
};

export default function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("tenants");
  const fmt = useFormat();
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
        {t("detail.loadError")}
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
      // Write bypasses useMutation, so the MutationCache hook can't see it.
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(
        result.data?.dev_url
          ? t("detail.invite.successWithLink")
          : t("detail.invite.successExisting"),
      );
    } catch (error) {
      toast.apiError(error, t("detail.invite.error"));
    } finally {
      setInviting(false);
    }
  }

  async function handleDocumentUpload() {
    if (!selectedFile) {
      toast.error(t("detail.uploadErrors.noFile"));
      return;
    }
    if (!propertyId) {
      toast.error(t("detail.uploadErrors.noProperty"));
      return;
    }
    if (
      !["application/pdf", "image/jpeg", "image/png"].includes(selectedFile.type) ||
      selectedFile.size > 15 * 1024 * 1024
    ) {
      toast.error(t("detail.uploadErrors.typeOrSize"));
      return;
    }
    if (documentType === "CONTRACT_SCAN" && selectedFile.type !== "application/pdf") {
      toast.error(t("detail.uploadErrors.contractMustBePdf"));
      return;
    }
    setIsUploading(true);
    try {
      const uploaded = await uploadMultipleFiles({
        files: [selectedFile],
        title: documentName || selectedFile.name,
        is_library: false,
      });
      const fileId = uploaded.data?.[0]?.id;
      if (!fileId) throw new Error(t("detail.uploadErrors.noFileId"));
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
      toast.success(t("detail.uploadErrors.success"));
    } catch (error) {
      toast.apiError(error, t("detail.uploadErrors.apiError"));
    } finally {
      setIsUploading(false);
    }
  }

  const invitation = invitations.data?.data?.[0];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={profile.full_name}
        description={t("detail.description")}
        actions={
          <Link href="/tenants">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("detail.back")}
            </Button>
          </Link>
        }
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="text-brand-500 h-5 w-5" />
              {t("detail.personalInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-gray-500">{t("detail.fields.fullName")}</dt>
                <dd className="font-medium">{profile.full_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">{t("detail.fields.status")}</dt>
                <dd>
                  <Badge variant={profile.status === "ACTIVE" ? "success" : "default"}>
                    {profile.status in statusLabelKeys
                      ? t(statusLabelKeys[profile.status])
                      : profile.status}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">{t("detail.fields.email")}</dt>
                <dd>{profile.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">{t("detail.fields.phone")}</dt>
                <dd>{profile.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">{t("detail.fields.idNumber")}</dt>
                <dd className="font-mono">{profile.id_number ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">{t("detail.fields.dateOfBirth")}</dt>
                <dd>{profile.date_of_birth ? fmt.date(profile.date_of_birth) : "—"}</dd>
              </div>
            </dl>
            {currentRole === "owner" && <TenantRating residentId={id} />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="text-brand-500 h-5 w-5" />
              {t("detail.access")}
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
                          ? t("detail.accessFrom", { date: fmt.date(access.started_at) })
                          : t("detail.accessNotStarted")}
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
                <p className="text-sm text-gray-500">{t("detail.noPropertyScope")}</p>
              )}
              {activeStay && (
                <p className="bg-brand-50 text-brand-700 rounded-lg p-3 text-sm">
                  {t("detail.activeStay", { room: activeStay.room_id.slice(0, 8) })}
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
              {t("detail.invite.title")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-gray-600">
              {t("detail.invite.description", {
                email: profile.email ?? t("detail.invite.noEmail"),
              })}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label={t("detail.invite.property")}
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
                    t("detail.invite.propertyFallback", {
                      id: access.property_id.slice(0, 8),
                    }),
                }))}
              />
              <Select
                label={t("detail.invite.room")}
                placeholder={t("detail.invite.roomPlaceholder")}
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
              <p className="text-sm text-amber-700">{t("detail.invite.noRooms")}</p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={() => void handleInvitation()}
                loading={inviting}
                disabled={
                  !profile.email || !selectedRoomId || Boolean(invitation?.accepted_at)
                }
              >
                {t("detail.invite.send")}
              </Button>
              {invitation && !invitation.accepted_at && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleInvitation(true)}
                  disabled={!selectedRoomId || inviting}
                >
                  {t("detail.invite.resend")}
                </Button>
              )}
              <span className="text-sm text-gray-600">
                {invitations.isLoading
                  ? t("detail.invite.checking")
                  : invitations.isError
                    ? t("detail.invite.historyError")
                    : invitation?.accepted_at
                      ? t("detail.invite.accepted")
                      : invitation
                        ? t("detail.invite.statusLine", {
                            state:
                              new Date(invitation.expires_at) <= new Date()
                                ? t("detail.invite.expired")
                                : invitation.delivery_status.toLowerCase(),
                            expiry: fmt.dateTime(invitation.expires_at),
                          })
                        : t("detail.invite.notSent")}
              </span>
            </div>
            {developmentLink && (
              <Input
                label={t("detail.invite.devLinkLabel")}
                value={developmentLink}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
              />
            )}
            <p className="text-xs leading-5 text-gray-500">
              {t("detail.invite.afterInviteBefore")}{" "}
              <Link href="/contracts" className="font-medium underline">
                {t("detail.invite.contractsLink")}
              </Link>
              {t("detail.invite.afterInviteAfter")}
            </p>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="text-brand-500 h-5 w-5" />
            {t("detail.stayHistory")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allStays.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("detail.stayColumns.room")}</TableHead>
                  <TableHead>{t("detail.stayColumns.type")}</TableHead>
                  <TableHead>{t("detail.stayColumns.moveIn")}</TableHead>
                  <TableHead>{t("detail.stayColumns.moveOut")}</TableHead>
                  <TableHead>{t("detail.stayColumns.status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allStays.map((stay) => (
                  <TableRow key={stay.id}>
                    <TableCell className="font-mono text-xs">{stay.room_id}</TableCell>
                    <TableCell>{stay.stay_type}</TableCell>
                    <TableCell>{fmt.dateTime(stay.move_in_at)}</TableCell>
                    <TableCell>
                      {stay.move_out_at ? fmt.dateTime(stay.move_out_at) : "—"}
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
            <p className="text-sm text-gray-500">{t("detail.noStays")}</p>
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
            {t("detail.documents.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {canManageDocuments && (
            <div className="border-brand-200 bg-brand-50/40 mb-5 grid gap-3 rounded-xl border border-dashed p-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
              <Input
                label={t("detail.documents.name")}
                placeholder={t("detail.documents.namePlaceholder")}
                value={documentName}
                onChange={(event) => setDocumentName(event.target.value)}
              />
              <Select
                label={t("detail.documents.type")}
                options={[
                  { value: "CCCD", label: t("detail.documents.typeOptions.CCCD") },
                  { value: "PASSPORT", label: t("detail.documents.typeOptions.PASSPORT") },
                  {
                    value: "CONTRACT_SCAN",
                    label: t("detail.documents.typeOptions.CONTRACT_SCAN"),
                  },
                  { value: "OTHER", label: t("detail.documents.typeOptions.OTHER") },
                ]}
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value)}
              />
              <div>
                <label
                  htmlFor="resident-document-file"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]"
                >
                  {t("detail.documents.file")}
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
                {t("detail.documents.upload")}
              </Button>
            </div>
          )}
          {allDocuments.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("detail.documents.columns.type")}</TableHead>
                  <TableHead>{t("detail.documents.columns.name")}</TableHead>
                  <TableHead>{t("detail.documents.columns.issuedDate")}</TableHead>
                  <TableHead>{t("detail.documents.columns.expiryDate")}</TableHead>
                  <TableHead>{t("detail.documents.columns.status")}</TableHead>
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
                        {document.document_name ?? t("detail.documents.downloadFallback")}
                      </a>
                    </TableCell>
                    <TableCell>
                      {document.issued_date ? fmt.date(document.issued_date) : "—"}
                    </TableCell>
                    <TableCell>
                      {document.expiry_date ? fmt.date(document.expiry_date) : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={document.verified_at ? "success" : "warning"}>
                        {document.verified_at
                          ? t("detail.documents.verified")
                          : t("detail.documents.unverified")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-gray-500">{t("detail.documents.empty")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
