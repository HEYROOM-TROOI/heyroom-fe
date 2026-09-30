"use client";

import { useState, useCallback, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  channelOptions,
  targetTypeOptions,
  reminderTypeOptions,
  statusOptions,
} from "../_mockup";
import type { PolicyTargetEntry, TargetType } from "../_mockup";
import type { DebtReminderPolicyCreateBody } from "@/api/models";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useGetRooms } from "@/api/endpoints/rooms";
import { useGetResidents } from "@/api/endpoints/residents";

type PolicyFormData = DebtReminderPolicyCreateBody;

interface PolicyFormProps<TData extends PolicyFormData = PolicyFormData> {
  mode: "create" | "edit";
  initialData?: Partial<TData>;
  onSubmit: (data: TData) => Promise<void>;
  isLoading?: boolean;
}

interface TargetEntry {
  id: string;
  targetType: TargetType;
  targetIds: string[];
}

export function PolicyForm({ mode, initialData, onSubmit, isLoading }: PolicyFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [reminderType, setReminderType] = useState(initialData?.reminderType ?? "BEFORE_DUE");
  const [daysOffset, setDaysOffset] = useState<number | "">(initialData?.daysOffset ?? -7);
  const [sendTime, setSendTime] = useState(initialData?.sendTime ?? "08:00");
  const [channels, setChannels] = useState<DebtReminderPolicyCreateBody["channels"]>(
    initialData?.channels ?? ["APP_PUSH"],
  );
  const [status, setStatus] = useState<DebtReminderPolicyCreateBody["status"]>(
    initialData?.status ?? "ACTIVE",
  );

  const [targets, setTargets] = useState<TargetEntry[]>(() => {
    if (initialData?.targets && initialData.targets.length > 0) {
      const byType: Record<string, string[]> = {};
      for (const t of initialData.targets) {
        if (t.targetId) {
          if (!byType[t.targetType]) byType[t.targetType] = [];
          byType[t.targetType].push(t.targetId);
        }
      }
      return Object.entries(byType).map(([targetType, ids], i) => ({
        id: String(i),
        targetType: targetType as TargetType,
        targetIds: ids,
      }));
    }
    return [{ id: "0", targetType: "ALL", targetIds: [] }];
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Tên chính sách không được để trống";
    } else if (name.length > 255) {
      newErrors.name = "Tên chính sách không được quá 255 ký tự";
    }

    if (channels.length === 0) {
      newErrors.channels = "Phải chọn ít nhất một kênh gửi";
    }

    const offsetVal = Number(daysOffset);
    if (reminderType === "BEFORE_DUE" && offsetVal > 0) {
      newErrors.daysOffset = "Loại 'Trước hạn' phải có số ngày âm (VD: -7)";
    }
    if (reminderType === "AFTER_DUE" && offsetVal < 0) {
      newErrors.daysOffset = "Loại 'Sau hạn' phải có số ngày dương (VD: 3)";
    }

    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(sendTime)) {
      newErrors.sendTime = "Thời gian gửi không hợp lệ (định dạng HH:MM)";
    }

    for (const t of targets) {
      if (t.targetType !== "ALL" && t.targetIds.length === 0) {
        newErrors["target_" + t.id] = "Vui lòng chọn ít nhất một đối tượng";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [name, channels, daysOffset, reminderType, sendTime, targets]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;

      const targetEntries: PolicyTargetEntry[] = [];
      for (const t of targets) {
        if (t.targetType === "ALL") {
          targetEntries.push({ targetType: "ALL", targetId: null });
        } else {
          for (const id of t.targetIds) {
            targetEntries.push({ targetType: t.targetType, targetId: id });
          }
        }
      }

      await onSubmit({
        name: name.trim(),
        reminderType,
        daysOffset: Number(daysOffset),
        sendTime,
        channels,
        status,
        targets: targetEntries,
      });
    },
    [name, reminderType, daysOffset, sendTime, channels, status, targets, validate, onSubmit],
  );

  const addTarget = useCallback(() => {
    setTargets((prev) => [
      ...prev,
      { id: String(Date.now()), targetType: "ALL", targetIds: [] },
    ]);
  }, []);

  const removeTarget = useCallback((id: string) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateTargetType = useCallback((id: string, type: TargetType) => {
    setTargets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, targetType: type, targetIds: [] } : t)),
    );
  }, []);

  const updateTargetIds = useCallback((id: string, ids: string[]) => {
    setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, targetIds: ids } : t)));
  }, []);

  const channelSelectOptions = channelOptions.map((c) => ({ value: c.value, label: c.label }));

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cơ bản</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">
                Tên chính sách <span className="text-red-500">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Nhắc nợ 7 ngày trước hạn"
                error={errors.name}
                maxLength={255}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">Loại nhắc nhở</label>
                <SearchableSelect
                  options={reminderTypeOptions.slice(1)}
                  value={reminderType}
                  onValueChange={(v) =>
                    setReminderType(v as DebtReminderPolicyCreateBody["reminderType"])
                  }
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">Số ngày offset</label>
                <Input
                  type="number"
                  value={daysOffset}
                  onChange={(e) =>
                    setDaysOffset(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  error={errors.daysOffset}
                />
                {errors.daysOffset && (
                  <p className="text-xs text-red-500">{errors.daysOffset}</p>
                )}
                <p className="text-xs text-gray-400">
                  {reminderType === "BEFORE_DUE"
                    ? "Âm: số ngày trước hạn (VD: -7)"
                    : reminderType === "AFTER_DUE"
                      ? "Dương: số ngày sau hạn (VD: 3)"
                      : "Luon = 0"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">Giờ gửi (HH:MM)</label>
                <Input
                  type="time"
                  value={sendTime}
                  onChange={(e) => setSendTime(e.target.value)}
                  error={errors.sendTime}
                />
                {errors.sendTime && <p className="text-xs text-red-500">{errors.sendTime}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">Trạng thái</label>
                <SearchableSelect
                  options={statusOptions.slice(1)}
                  value={status}
                  onValueChange={(v) => setStatus(v as DebtReminderPolicyCreateBody["status"])}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">
                Kênh gửi <span className="text-red-500">*</span>
              </label>
              <MultiSelect
                options={channelSelectOptions}
                value={channels}
                onValueChange={(v) =>
                  setChannels(v as DebtReminderPolicyCreateBody["channels"])
                }
                showSelectAll={false}
              />
              {errors.channels && <p className="text-xs text-red-500">{errors.channels}</p>}
            </div>
          </CardContent>
        </Card>

        <TargetsCard
          targets={targets}
          onAdd={addTarget}
          onRemove={removeTarget}
          onUpdateType={updateTargetType}
          onUpdateIds={updateTargetIds}
          errors={errors}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="submit" loading={isLoading}>
          {mode === "create" ? "Tạo chính sách" : "Lưu thay đổi"}
        </Button>
      </div>
    </form>
  );
}

interface TargetsCardProps {
  targets: TargetEntry[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdateType: (id: string, type: TargetType) => void;
  onUpdateIds: (id: string, ids: string[]) => void;
  errors: Record<string, string>;
}

function TargetsCard({
  targets,
  onAdd,
  onRemove,
  onUpdateType,
  onUpdateIds,
  errors,
}: TargetsCardProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Đối tượng áp dụng</CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Thêm đối tượng
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {targets.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">
            Chưa có đối tượng nào. Nhấn &quot;Thêm đối tượng&quot; để bắt đầu.
          </p>
        ) : (
          targets.map((target, index) => (
            <TargetRow
              key={target.id}
              index={index}
              entry={target}
              onTypeChange={(type) => onUpdateType(target.id, type)}
              onIdsChange={(ids) => onUpdateIds(target.id, ids)}
              onRemove={() => onRemove(target.id)}
              error={errors["target_" + target.id]}
            />
          ))
        )}
        <p className="mt-1 text-xs text-gray-400">
          Có thể chọn nhiều đối tượng cùng loại trong một hàng, mỗi hàng đại diện cho mội nhóm
          loại đối tượng
        </p>
      </CardContent>
    </Card>
  );
}

interface TargetRowProps {
  index: number;
  entry: TargetEntry;
  onTypeChange: (type: TargetType) => void;
  onIdsChange: (ids: string[]) => void;
  onRemove: () => void;
  error?: string;
}

function TargetRow({
  index,
  entry,
  onTypeChange,
  onIdsChange,
  onRemove,
  error,
}: TargetRowProps) {
  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Đối tượng #{index + 1}</span>
        <button
          type="button"
          onClick={onRemove}
          className="ml-auto rounded-md p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <SearchableSelect
          options={targetTypeOptions}
          value={entry.targetType}
          onValueChange={(v) => onTypeChange(v as TargetType)}
          placeholder="Chọn loại đối tượng"
          label="Loai Đối tượng"
        />

        {entry.targetType !== "ALL" && (
          <EntitySelector
            targetType={entry.targetType}
            values={entry.targetIds}
            onValuesChange={onIdsChange}
          />
        )}
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

interface EntitySelectorProps {
  targetType: TargetType;
  values: string[];
  onValuesChange: (ids: string[]) => void;
}

function EntitySelector({ targetType, values, onValuesChange }: EntitySelectorProps) {
  const [search, setSearch] = useState("");

  const buildingSearch = useGetBuildings(
    useMemo(
      () => ({
        page: 1,
        pageSize: 50,
        filters: search ? "deleted_at==null,name|code@=" + search : "deleted_at==null",
      }),
      [search],
    ),
  );

  const apartmentSearch = useGetApartments(
    useMemo(
      () => ({
        page: 1,
        pageSize: 50,
        filters: search ? "deleted_at==null,name|code@=" + search : "deleted_at==null",
      }),
      [search],
    ),
  );

  const roomSearch = useGetRooms(
    useMemo(
      () => ({
        page: 1,
        pageSize: 50,
        filters: search ? "deleted_at==null,name|code@=" + search : "deleted_at==null",
      }),
      [search],
    ),
  );

  const residentSearch = useGetResidents(
    useMemo(
      () => ({
        page: 1,
        pageSize: 50,
        filters: search
          ? "deleted_at==null,full_name|phone|id_number@=" + search
          : "deleted_at==null",
      }),
      [search],
    ),
  );

  const options = useMemo(() => {
    switch (targetType) {
      case "BUILDING":
        return (
          buildingSearch.data?.data?.rows.map((b) => ({
            value: b.id,
            label: b.name + " (" + b.code + ")",
          })) ?? []
        );
      case "APARTMENT":
        return (
          apartmentSearch.data?.data?.rows.map((a) => ({
            value: a.id,
            label: a.name + " (" + a.code + ")",
            description: a.floor != null ? "Tầng " + a.floor : undefined,
          })) ?? []
        );
      case "ROOM":
        return (
          roomSearch.data?.data?.rows.map((r) => ({
            value: r.id,
            label: r.name + " (" + r.code + ")",
            description: r.floor != null ? "Tầng " + r.floor : undefined,
          })) ?? []
        );
      case "RESIDENT":
        return (
          residentSearch.data?.data?.rows.map((r) => ({
            value: r.id,
            label: r.full_name,
            description: [r.phone, r.id_number].filter(Boolean).join(" · "),
          })) ?? []
        );
      default:
        return [];
    }
  }, [
    targetType,
    buildingSearch.data,
    apartmentSearch.data,
    roomSearch.data,
    residentSearch.data,
  ]);

  const isLoading =
    targetType === "BUILDING"
      ? buildingSearch.isLoading
      : targetType === "APARTMENT"
        ? apartmentSearch.isLoading
        : targetType === "ROOM"
          ? roomSearch.isLoading
          : residentSearch.isLoading;

  const targetLabel =
    targetType === "BUILDING"
      ? "toa nha"
      : targetType === "APARTMENT"
        ? "can ho"
        : targetType === "ROOM"
          ? "phong"
          : "cu dan";

  return (
    <MultiSelect
      options={options}
      value={values}
      onValueChange={onValuesChange}
      onSearchChange={setSearch}
      isLoading={isLoading}
      placeholder={"Chọn " + targetLabel + "..."}
      searchPlaceholder={"Tìm " + targetLabel + "..."}
      emptyText={"Không tìm thấy " + targetLabel}
      label={"Chọn " + targetLabel}
      showSelectAll={true}
    />
  );
}
