"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/utils/toast";
import {
  apiErrorOf,
  messagingApi,
  messagingKeys,
  useSupportSettings,
  type SupportHours,
} from "@/lib/api/messaging";

/** Admin: support office hours used by the automatic "Nhân viên sẽ trả lời lúc …" reply (DESIGN §7.8). */
export default function SupportSettingsPage() {
  const t = useTranslations("messaging.settings");
  const qc = useQueryClient();
  const settings = useSupportSettings();
  const [draft, setForm] = useState<SupportHours | null>(null);
  const form = draft ?? settings.data?.value ?? null;
  const weekdays = t.raw("weekdays") as string[];
  const save = useMutation({
    mutationFn: () =>
      messagingApi.updateSupportSettings({
        ...form!,
        expected_updated_at: settings.data?.updated_at ?? null,
      }),
    onSuccess: () => {
      toast.success(t("saved"));
      setForm(null);
      void qc.invalidateQueries({ queryKey: messagingKeys.supportSettings });
    },
    onError: (error) => {
      if (apiErrorOf(error).code === "CONFLICT") {
        toast.error(t("conflict"));
        setForm(null);
        void qc.invalidateQueries({ queryKey: messagingKeys.supportSettings });
      } else toast.apiError(error);
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      {!form ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        <form
          className="flex max-w-xl flex-col gap-5 rounded-2xl border border-[#e8e2d8] bg-white p-5"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          {settings.data?.is_default ? (
            <p className="text-xs text-slate-500">{t("default")}</p>
          ) : null}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">{t("days")}</legend>
            <div className="flex flex-wrap gap-2">
              {weekdays.map((label, day) => {
                const on = form.days.includes(day);
                return (
                  <label
                    key={day}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium ${on ? "bg-[#123b70] text-white" : "bg-slate-100 text-slate-700"}`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() =>
                        setForm({
                          ...form,
                          days: on
                            ? form.days.filter((d) => d !== day)
                            : [...form.days, day].sort(),
                        })
                      }
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("open")}
              type="time"
              required
              value={form.open}
              onChange={(e) => setForm({ ...form, open: e.target.value })}
            />
            <Input
              label={t("close")}
              type="time"
              required
              value={form.close}
              onChange={(e) => setForm({ ...form, close: e.target.value })}
            />
          </div>
          <Input
            label={t("expected")}
            type="number"
            min={1}
            max={1440}
            required
            value={String(form.expected_reply_minutes)}
            onChange={(e) =>
              setForm({ ...form, expected_reply_minutes: Number(e.target.value) })
            }
          />
          <div>
            <Button type="submit" loading={save.isPending} disabled={!form.days.length}>
              {t("save")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
