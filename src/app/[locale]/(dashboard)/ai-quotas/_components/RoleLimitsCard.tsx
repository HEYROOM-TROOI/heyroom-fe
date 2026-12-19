"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AI_QUOTA_ROLES,
  getAiQuotaSettings,
  updateAiQuotaSettings,
  type AiQuotaSettings,
} from "@/lib/api/ai-quotas";
import { toast } from "@/lib/utils/toast";

const MESSAGE_MAX = 1000;
const TOKEN_MAX = 10_000_000;

/** Messages/day per role plus the signed-out guest token caps; one Save for all. */
export function RoleLimitsCard() {
  const t = useTranslations("assistant.admin");
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: ["ai-quota-settings"], queryFn: getAiQuotaSettings });
  const state = settings.data?.data ?? null;
  // The draft keeps the updated_at it was copied from, so a refetch while editing can
  // never turn a stale draft into a save that silently overwrites another admin.
  const [draft, setDraft] = useState<{ value: AiQuotaSettings; base: string | null } | null>(
    null,
  );
  const value = draft?.value ?? state?.value ?? null;
  const edit = (next: AiQuotaSettings) =>
    setDraft((current) => ({
      value: next,
      base: current ? current.base : (state?.updated_at ?? null),
    }));

  const save = useMutation({
    mutationFn: (next: { value: AiQuotaSettings; base: string | null }) =>
      updateAiQuotaSettings({ ...next.value, expected_updated_at: next.base }),
    onSuccess: async () => {
      toast.success(t("saved"));
      setDraft(null);
      await queryClient.invalidateQueries({ queryKey: ["ai-quota-settings"] });
      await queryClient.invalidateQueries({ queryKey: ["ai-quota-overrides"] });
    },
    onError: async (error) => {
      if ((error as { status?: number }).status !== 409) {
        toast.apiError(error, t("saveError"));
        return;
      }
      toast.error(t("conflict"));
      setDraft(null);
      await settings.refetch();
    },
  });

  const setRole = (role: (typeof AI_QUOTA_ROLES)[number], limit: number | undefined) =>
    value && edit({ ...value, roles: { ...value.roles, [role]: limit ?? 0 } });
  const setGuest = (key: keyof AiQuotaSettings["guest"], tokens: number | undefined) =>
    value && edit({ ...value, guest: { ...value.guest, [key]: tokens ?? 0 } });

  return (
    <section className="rounded-2xl border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{t("rolesTitle")}</h2>
            {state?.is_default && <Badge>{t("defaultsBadge")}</Badge>}
          </div>
          <p className="text-xs text-slate-500">{t("rolesHint")}</p>
        </div>
        <Button
          size="sm"
          disabled={!draft || save.isPending}
          loading={save.isPending}
          onClick={() => draft && save.mutate(draft)}
        >
          {t("save")}
        </Button>
      </div>
      {value && (
        <div className="grid gap-6 p-5 lg:grid-cols-2">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("colRole")}</TableHead>
                  <TableHead className="w-48">{t("colLimit")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {AI_QUOTA_ROLES.map((role) => (
                  <TableRow key={role}>
                    <TableCell className="font-medium">{t(`role.${role}`)}</TableCell>
                    <TableCell>
                      <FormattedNumberInput
                        aria-label={`${t(`role.${role}`)} — ${t("colLimit")}`}
                        value={value.roles[role]}
                        min={0}
                        max={MESSAGE_MAX}
                        onValueChange={(limit) => setRole(role, limit)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">{t("guestTitle")}</h3>
            <FormattedNumberInput
              label={t("guestTokens")}
              value={value.guest.daily_tokens}
              min={0}
              max={TOKEN_MAX}
              onValueChange={(tokens) => setGuest("daily_tokens", tokens)}
            />
            <FormattedNumberInput
              label={t("guestTokensTotal")}
              value={value.guest.daily_tokens_total}
              min={0}
              max={TOKEN_MAX}
              onValueChange={(tokens) => setGuest("daily_tokens_total", tokens)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
