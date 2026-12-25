"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  assignIncident,
  cancelIncident,
  createTechnician,
  reopenIncident,
  resolveIncident,
  useListIncidentTechnicians,
} from "@/api/endpoints/incident";
import type { IncidentDetail } from "@/api/models";
import { useMutation } from "@tanstack/react-query";
import { useRefreshIncidents } from "@/components/incidents/incident-ui";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Input } from "@/components/ui/input";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";

export type DialogAction = "assign" | "resolve" | "reopen" | "cancel";
const NEW = "new";

export function ActionDialog({
  row,
  action,
  onClose,
}: {
  row: IncidentDetail;
  action: DialogAction;
  onClose: () => void;
}) {
  const t = useTranslations("operations.incidents");
  const refresh = useRefreshIncidents();
  const contacts = useListIncidentTechnicians(row.id, {
    query: { enabled: action === "assign" },
  });
  const contactRows = contacts.data?.data?.rows ?? [];
  const [note, setNote] = useState("");
  const [cost, setCost] = useState<number | undefined>(row.actual_cost ?? undefined);
  const [photos, setPhotos] = useState<string[]>([]);
  const [chosen, setChosen] = useState(row.technician_id ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [when, setWhen] = useState("");
  // First repairer ever: no list to choose from, so ask for the name and number right away.
  const adding = chosen === NEW || (contacts.isSuccess && contactRows.length === 0);
  const text = note.trim();
  const declining = action === "cancel" && row.viewer === "owner" && row.origin === "TENANT";
  const noteRequired = declining || action === "reopen";

  const save = useMutation({
    mutationFn: async () => {
      if (action === "resolve")
        return resolveIncident(row.id, {
          note: text || null,
          cost: cost ?? null,
          photo_ids: photos,
        });
      if (action === "reopen") return reopenIncident(row.id, { note: text });
      if (action === "cancel") return cancelIncident(row.id, { note: text || null });
      let technicianId = chosen;
      if (adding) {
        const created = await createTechnician({ name: name.trim(), phone: phone.trim() });
        technicianId = created.data!.id;
        // The contact is saved: if assigning fails, retrying must not add it twice.
        setChosen(technicianId);
        await contacts.refetch();
      }
      return assignIncident(row.id, {
        technician_id: technicianId,
        scheduled_at: when ? new Date(when).toISOString() : null,
      });
    },
    onSuccess: async () => {
      await refresh();
      toast.success(t("updatedToast"));
      onClose();
    },
    onError: (error) => toast.apiError(error),
  });
  const valid =
    action === "assign"
      ? adding
        ? name.trim().length >= 2 && phone.trim().length >= 8
        : Boolean(chosen)
      : !noteRequired || text.length >= 3;
  const key = declining ? "decline" : action;

  return (
    <FormDialog
      title={t(`action.${key}`)}
      description={t(`actionHint.${key}`)}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("back")}
          </Button>
          <Button
            variant={action === "cancel" ? "danger" : "primary"}
            loading={save.isPending}
            disabled={!valid}
            onClick={() => save.mutate()}
          >
            {t(`confirm.${key}`)}
          </Button>
        </>
      }
    >
      {action === "assign" ? (
        <>
          {contactRows.length > 0 ? (
            <Select
              label={t("repairerLabel")}
              options={[
                ...contactRows.map((contact) => ({
                  value: contact.id,
                  label: [contact.name, contact.specialty, contact.phone]
                    .filter(Boolean)
                    .join(" · "),
                })),
                { value: NEW, label: t("newRepairer") },
              ]}
              value={chosen}
              onValueChange={setChosen}
              placeholder={t("repairerPlaceholder")}
            />
          ) : null}
          {adding ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t("repairerName")}
                value={name}
                maxLength={150}
                onChange={(event) => setName(event.target.value)}
              />
              <Input
                label={t("repairerPhone")}
                type="tel"
                value={phone}
                maxLength={20}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>
          ) : null}
          <Input
            label={t("whenOptional")}
            type="datetime-local"
            value={when}
            onChange={(event) => setWhen(event.target.value)}
          />
        </>
      ) : (
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          {t(noteRequired ? "reason" : "noteOptional")}
          <Textarea
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
      )}
      {action === "resolve" ? (
        <>
          <FormattedNumberInput
            label={t("costOptional")}
            value={cost}
            onValueChange={setCost}
            min={0}
            step={10000}
            suffix="₫"
          />
          <PhotoPicker value={photos} onChange={setPhotos} label={t("addPhotos")} max={6} />
        </>
      ) : null}
    </FormDialog>
  );
}
