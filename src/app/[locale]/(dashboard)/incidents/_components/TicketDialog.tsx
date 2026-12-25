"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useListIncidentRooms } from "@/api/endpoints/incident";
import { useCreateServiceTicket } from "@/api/endpoints/service-ticket";
import type { ServiceTicketCategory } from "@/api/models";
import { UrgentSwitch, useRefreshIncidents } from "@/components/incidents/incident-ui";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";

/** A landlord asks HeyRoom for help with a device or the app; the talk continues in Messages. */
export function TicketDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations("operations.tickets");
  const refresh = useRefreshIncidents();
  const rooms = useListIncidentRooms({ scope: "managed" });
  const create = useCreateServiceTicket();
  const [category, setCategory] = useState<ServiceTicketCategory>("IOT_DEVICE");
  const [roomId, setRoomId] = useState("");
  const [body, setBody] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  const submit = () =>
    create.mutate(
      {
        data: {
          category,
          body: body.trim(),
          room_id: roomId || null,
          priority: urgent ? "URGENT" : "MEDIUM",
          photo_ids: photos,
        },
      },
      {
        onSuccess: async () => {
          await refresh();
          toast.success(t("sentToast"));
          onClose();
        },
        onError: (error) => toast.apiError(error),
      },
    );

  return (
    <FormDialog
      title={t("create")}
      description={t("createHint")}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            loading={create.isPending}
            disabled={body.trim().length < 5}
            onClick={submit}
          >
            {t("send")}
          </Button>
        </>
      }
    >
      <Select
        label={t("categoryLabel")}
        options={(["IOT_DEVICE", "BUG"] as const).map((value) => ({
          value,
          label: t(`category.${value}`),
        }))}
        value={category}
        onValueChange={(value) => setCategory(value as ServiceTicketCategory)}
      />
      <SearchableSelect
        label={t("roomOptional")}
        placeholder={t("noRoom")}
        options={(rooms.data?.data ?? []).map((row) => ({
          value: row.id,
          label: `${row.name} · ${row.property_name}`,
        }))}
        value={roomId}
        onValueChange={setRoomId}
      />
      <label className="block space-y-1.5 text-sm font-medium text-slate-700">
        {t("body")}
        <Textarea
          rows={4}
          maxLength={2000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={t("bodyPlaceholder")}
        />
      </label>
      <PhotoPicker value={photos} onChange={setPhotos} label={t("addPhotos")} max={5} />
      <UrgentSwitch hint={t("urgentHint")} checked={urgent} onChange={setUrgent} />
    </FormDialog>
  );
}
