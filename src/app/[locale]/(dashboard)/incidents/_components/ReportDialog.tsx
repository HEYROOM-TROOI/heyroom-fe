"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  useCreateIncident,
  useListIncidentRooms,
  useListIncidentTypes,
} from "@/api/endpoints/incident";
import { UrgentSwitch, useRefreshIncidents } from "@/components/incidents/incident-ui";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";

const FIRST_LINE = 120;

/** Tenant reports a problem in their room; an owner writes a repair note for themself. */
export function ReportDialog({ owner, onClose }: { owner: boolean; onClose: () => void }) {
  const t = useTranslations("operations.incidents");
  const refresh = useRefreshIncidents();
  const rooms = useListIncidentRooms({ scope: owner ? "managed" : "reported" });
  const types = useListIncidentTypes();
  const create = useCreateIncident();
  const [roomId, setRoomId] = useState("");
  const [typeId, setTypeId] = useState("");
  const [description, setDescription] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  const roomRows = rooms.data?.data ?? [];
  const room =
    roomRows.find((row) => row.id === roomId) ??
    (roomRows.length === 1 ? roomRows[0] : undefined);
  // A property's own types only make sense for its rooms.
  const typeRows = (types.data?.data?.rows ?? []).filter(
    (type) => !type.property_id || type.property_id === room?.property_id,
  );
  const type = typeRows.find((row) => row.id === typeId);
  const text = description.trim();

  const submit = () => {
    if (!room || !type) return;
    const firstLine = text.split("\n")[0]!.trim();
    // The list shows the first line of what they wrote; nothing written → the type names it.
    const title =
      firstLine.length >= 3 ? firstLine.slice(0, FIRST_LINE) : `${type.name} · ${room.name}`;
    create.mutate(
      {
        data: {
          origin: owner ? "OWNER" : "TENANT",
          room_id: room.id,
          type_id: type.id,
          title,
          description: text && text !== title ? text : null,
          priority: urgent ? "URGENT" : "MEDIUM",
          photo_ids: photos,
        },
      },
      {
        onSuccess: async () => {
          await refresh();
          toast.success(t(owner ? "notedToast" : "reportedToast"));
          onClose();
        },
        onError: (error) => toast.apiError(error),
      },
    );
  };

  return (
    <FormDialog
      title={t(owner ? "create.owner" : "create.tenant")}
      description={t(owner ? "createHint.owner" : "createHint.tenant")}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            data-rumi="incident-send"
            loading={create.isPending}
            disabled={!room || !type}
            onClick={submit}
          >
            {t(owner ? "save" : "send")}
          </Button>
        </>
      }
    >
      {rooms.isSuccess && roomRows.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{t("noRoom")}</p>
      ) : (
        <>
          {roomRows.length > 1 ? (
            <SearchableSelect
              label={t("room")}
              options={roomRows.map((row) => ({
                value: row.id,
                label: `${row.name} · ${row.property_name}`,
              }))}
              value={room?.id ?? ""}
              onValueChange={(value) => {
                setRoomId(value);
                setTypeId("");
              }}
              placeholder={t("roomPlaceholder")}
            />
          ) : room ? (
            <p className="text-sm text-slate-600">
              {t("room")}: <strong>{room.name}</strong> · {room.property_name}
            </p>
          ) : null}
          <div data-rumi="incident-type">
            <Select
              label={t("type")}
              options={typeRows.map((row) => ({ value: row.id, label: row.name }))}
              value={typeId}
              onValueChange={setTypeId}
              placeholder={t("typePlaceholder")}
            />
          </div>
          <label
            data-rumi="incident-details"
            className="block space-y-1.5 text-sm font-medium text-slate-700"
          >
            {t("details")}
            <Textarea
              rows={3}
              maxLength={5000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t("detailsPlaceholder")}
            />
          </label>
          <PhotoPicker value={photos} onChange={setPhotos} label={t("addPhotos")} max={6} />
          <UrgentSwitch checked={urgent} onChange={setUrgent} />
        </>
      )}
    </FormDialog>
  );
}
