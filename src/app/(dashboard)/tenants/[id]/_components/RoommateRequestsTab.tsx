"use client";

import { useState } from "react";
import {
  UserPlus,
  Check,
  X,
  LogIn,
  Clock,
  User,
  Phone,
  Calendar,
  Briefcase,
  Globe,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateRoommateRequest,
  useGetResidentRoommateRequests,
  useApproveRoommateRequest,
  useRejectRoommateRequest,
  useCheckInRoommateRequest,
} from "@/api/endpoints/roommate-requests";

const STATUS_LABELS: Record<string, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
};

const STATUS_VARIANTS: Record<string, "default" | "warning" | "success" | "danger"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

const RELATIONSHIP_OPTIONS = [
  "Anh/chị em",
  "Vợ/chồng",
  "Cha/mẹ",
  "Con cái",
  "Người thân",
  "Khác",
];

const STAY_TYPE_OPTIONS = [
  { label: "Lâu dài", value: "permanent" },
  { label: "Tạm thời", value: "temporary" },
  { label: "Bảo trì", value: "maintenance" },
  { label: "Cách ly", value: "quarantine" },
  { label: "Khách", value: "guest" },
];

interface RoommateRequestsTabProps {
  residentId: string;
}

export function RoommateRequestsTab({ residentId }: RoommateRequestsTabProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [checkInId, setCheckInId] = useState<string | null>(null);
  const [checkInMode, setCheckInMode] = useState<"bed" | "room" | "current">("current");
  const [bedId, setBedId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [stayType, setStayType] = useState("permanent");
  const queryClient = useQueryClient();

  const { data: requestsData, isLoading } = useGetResidentRoommateRequests(
    residentId,
    undefined,
    { query: {} },
  );

  const createMutation = useCreateRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success("Đã tạo yêu cầu người ở cùng");
        setCreateOpen(false);
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Không thể tạo yêu cầu");
      },
    },
  });

  const approveMutation = useApproveRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success("Đã duyệt yêu cầu");
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Không thể duyệt yêu cầu");
      },
    },
  });

  const rejectMutation = useRejectRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success("Đã từ chối yêu cầu");
        setRejectId(null);
        setRejectReason("");
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Không thể từ chối yêu cầu");
      },
    },
  });

  const checkInMutation = useCheckInRoommateRequest({
    mutation: {
      onSuccess: () => {
        toast.success("Đã check-in thành công");
        setCheckInId(null);
        queryClient.invalidateQueries({
          queryKey: [`/api/v1/residents/${residentId}/roommate-requests`],
        });
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Không thể check-in");
      },
    },
  });

  const requests =
    (requestsData?.data as unknown as { rows?: Array<Record<string, unknown>> } | undefined)
      ?.rows || [];

  const handleApprove = (id: string) => {
    approveMutation.mutate({ id });
  };

  const handleReject = () => {
    if (!rejectId) return;
    if (!rejectReason.trim()) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }
    rejectMutation.mutate({ id: rejectId, data: { reason: rejectReason } });
  };

  const handleCheckIn = () => {
    if (!checkInId) return;
    const data: Record<string, unknown> = {};
    if (checkInMode === "bed") {
      if (!bedId.trim()) {
        toast.error("Vui lòng nhập bed ID");
        return;
      }
      data.bed_id = bedId;
      data.stay_type = stayType;
    } else if (checkInMode === "room") {
      if (!roomId.trim()) {
        toast.error("Vui lòng nhập room ID");
        return;
      }
      data.room_id = roomId;
      data.stay_type = stayType;
    } else {
      data.use_requester_current_bed = true;
    }
    checkInMutation.mutate({ id: checkInId, data });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Create button */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<UserPlus className="h-4 w-4" />}
          onClick={() => setCreateOpen(true)}
        >
          Thêm người ở cùng
        </Button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner />
        </div>
      ) : requests.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-gray-500">Chưa có yêu cầu người ở cùng</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {requests.map((req) => {
            const status = (req.status as string) || "pending";
            const roommate = req.roommate as
              | {
                  full_name: string;
                  phone: string | null;
                  id_card: string | null;
                  status: string;
                }
              | undefined;
            const isCheckedIn = !!req.resident_stay_id;
            const rejectionReason = req.rejection_reason as string | null;

            return (
              <Card key={req.id as string}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">
                          {roommate?.full_name || "N/A"}
                        </span>
                        <Badge variant={STATUS_VARIANTS[status] || "default"}>
                          {STATUS_LABELS[status] || status}
                        </Badge>
                        {isCheckedIn && <Badge variant="success">Đã check-in</Badge>}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        {roommate?.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {roommate.phone}
                          </span>
                        )}
                        {roommate?.id_card && <span>CCCD: {roommate.id_card}</span>}
                        {(req.relationship as string | null) && (
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {req.relationship as string}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(req.created_at as string)}
                        </span>
                      </div>
                      {rejectionReason && (
                        <p className="text-xs text-red-600">
                          Lý do từ chối: {rejectionReason}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            leftIcon={<Check className="h-3.5 w-3.5" />}
                            onClick={() => handleApprove(req.id as string)}
                            disabled={approveMutation.isPending}
                          >
                            Duyệt
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            leftIcon={<X className="h-3.5 w-3.5" />}
                            onClick={() => {
                              setRejectId(req.id as string);
                              setRejectReason("");
                            }}
                            disabled={rejectMutation.isPending}
                          >
                            Từ chối
                          </Button>
                        </>
                      )}
                      {status === "approved" && !isCheckedIn && (
                        <Button
                          size="sm"
                          leftIcon={<LogIn className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setCheckInId(req.id as string);
                            setCheckInMode("current");
                            setBedId("");
                            setRoomId("");
                            setStayType("permanent");
                          }}
                          disabled={checkInMutation.isPending}
                        >
                          Check-in
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          className="max-w-lg"
          title="Thêm người ở cùng"
          description="Tạo yêu cầu đăng ký người ở cùng mới"
        >
          <CreateRoommateForm
            onSubmit={(data) => createMutation.mutate({ data })}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={!!rejectId} onOpenChange={(v) => !v && setRejectId(null)}>
        <DialogContent
          className="max-w-md"
          title="Từ chối yêu cầu"
          description="Nhập lý do từ chối"
        >
          <div className="flex flex-col gap-4">
            <Input
              label="Lý do từ chối"
              placeholder="Nhập lý do..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectId(null)}>
                Hủy
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                disabled={rejectMutation.isPending || !rejectReason.trim()}
              >
                {rejectMutation.isPending ? "Đang xử lý..." : "Từ chối"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Check-in dialog */}
      <Dialog open={!!checkInId} onOpenChange={(v) => !v && setCheckInId(null)}>
        <DialogContent
          className="max-w-md"
          title="Check-in người ở cùng"
          description="Chọn cách xếp phòng"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Cách xếp phòng</label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={checkInMode === "current" ? "primary" : "outline"}
                  onClick={() => setCheckInMode("current")}
                >
                  Dùng bed hiện tại
                </Button>
                <Button
                  size="sm"
                  variant={checkInMode === "bed" ? "primary" : "outline"}
                  onClick={() => setCheckInMode("bed")}
                >
                  Chọn bed
                </Button>
                <Button
                  size="sm"
                  variant={checkInMode === "room" ? "primary" : "outline"}
                  onClick={() => setCheckInMode("room")}
                >
                  Chọn room
                </Button>
              </div>
            </div>

            {checkInMode === "bed" && (
              <Input
                label="Bed ID"
                placeholder="Nhập bed UUID"
                value={bedId}
                onChange={(e) => setBedId(e.target.value)}
              />
            )}
            {checkInMode === "room" && (
              <Input
                label="Room ID"
                placeholder="Nhập room UUID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
              />
            )}
            {(checkInMode === "bed" || checkInMode === "room") && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">Loại lưu trú</label>
                <div className="flex flex-wrap gap-2">
                  {STAY_TYPE_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      size="sm"
                      variant={stayType === opt.value ? "primary" : "outline"}
                      onClick={() => setStayType(opt.value)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCheckInId(null)}>
                Hủy
              </Button>
              <Button onClick={handleCheckIn} disabled={checkInMutation.isPending}>
                {checkInMutation.isPending ? "Đang xử lý..." : "Check-in"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CreateRoommateForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (data: {
    full_name: string;
    phone?: string;
    id_card?: string;
    date_of_birth?: string;
    nationality?: string;
    job?: string;
    relationship?: string;
  }) => void;
  isLoading: boolean;
}) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [idCard, setIdCard] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nationality, setNationality] = useState("Việt Nam");
  const [job, setJob] = useState("");
  const [relationship, setRelationship] = useState("");

  const handleSubmit = () => {
    if (!fullName.trim()) {
      toast.error("Vui lòng nhập họ tên");
      return;
    }
    if (!phone.trim() && !idCard.trim()) {
      toast.error("Phải có ít nhất số điện thoại hoặc CCCD");
      return;
    }
    onSubmit({
      full_name: fullName,
      phone: phone || undefined,
      id_card: idCard || undefined,
      date_of_birth: dateOfBirth || undefined,
      nationality: nationality || undefined,
      job: job || undefined,
      relationship: relationship || undefined,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <Input
        label="Họ và tên *"
        placeholder="Nguyễn Văn A"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Số điện thoại"
          placeholder="0901234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Input
          label="CCCD"
          placeholder="079205001101"
          value={idCard}
          onChange={(e) => setIdCard(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Ngày sinh"
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />
        <Input
          label="Quốc tịch"
          placeholder="Việt Nam"
          value={nationality}
          onChange={(e) => setNationality(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Nghề nghiệp"
          placeholder="Nhân viên văn phòng"
          value={job}
          onChange={(e) => setJob(e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Mối quan hệ</label>
          <select
            className="h-9 rounded-md border border-gray-300 px-3 text-sm"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
          >
            <option value="">Chọn...</option>
            {RELATIONSHIP_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => {}}>
          Hủy
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? "Đang tạo..." : "Tạo yêu cầu"}
        </Button>
      </div>
    </div>
  );
}
