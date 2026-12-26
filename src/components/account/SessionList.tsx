"use client";

import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { revokeSession } from "@/api/endpoints/authentication";
import { Button } from "@/components/ui/button";
import {
  ACCOUNT_SESSIONS_QUERY_KEY,
  useAccountSessions,
  type AccountSession,
} from "@/lib/api/profile";
import { useFormat } from "@/lib/i18n/use-format";
import { describeDevice } from "@/lib/utils/describe-device";
import { toast } from "@/lib/utils/toast";

const SHOWN_FIRST = 4;

/** Devices still signed in; any of them except this one can be signed out from here. */
export function SessionList({ enabled }: { enabled: boolean }) {
  const t = useTranslations("account.security.devices");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const query = useAccountSessions(enabled);
  const [showAll, setShowAll] = useState(false);
  const [openedAt] = useState(() => Date.now());
  const revoke = useMutation({
    mutationFn: (id: string) => revokeSession(id),
    onSuccess: () => toast.success(t("signedOut")),
    onError: (error) => toast.apiError(error, t("signOutFailed")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ACCOUNT_SESSIONS_QUERY_KEY }),
  });

  const nameOf = (session: AccountSession) => {
    if (session.platform === "mobile") return session.device_name ?? t("mobileApp");
    const { browser, system } = describeDevice(session.user_agent);
    if (browser && system) return t("browserOnSystem", { browser, system });
    return browser ?? system ?? session.device_name ?? t("unknown");
  };

  // Sessions that ran out on their own keep the "active" status on the server.
  const sessions = (query.data?.data?.rows ?? [])
    .filter(
      (session) =>
        session.is_current ||
        !session.refresh_expires_at ||
        new Date(session.refresh_expires_at).getTime() > openedAt,
    )
    .sort((a, b) => Number(b.is_current) - Number(a.is_current));

  if (query.isLoading)
    return <div className="m-6 h-16 animate-pulse rounded-md bg-[#eee8de] sm:m-8" />;
  if (query.isError)
    return (
      <div className="flex flex-wrap items-center gap-3 p-6 text-sm text-slate-600 sm:px-8">
        <p role="alert">{t("loadFailed")}</p>
        <Button variant="outline" className="rounded-md" onClick={() => void query.refetch()}>
          {t("retry")}
        </Button>
      </div>
    );

  return (
    <>
      <ul className="divide-y divide-[#eee8de]">
        {(showAll ? sessions : sessions.slice(0, SHOWN_FIRST)).map((session) => {
          const handheld =
            session.platform === "mobile" || describeDevice(session.user_agent).handheld;
          const Icon = handheld ? Smartphone : Monitor;
          return (
            <li key={session.id} className="flex items-center gap-4 px-6 py-4 sm:px-8">
              <Icon className="size-5 shrink-0 text-slate-500" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{nameOf(session)}</p>
                <p className="mt-0.5 text-xs leading-5 text-slate-500">
                  {session.last_used_at
                    ? t("lastUsed", { time: fmt.dateTime(session.last_used_at) })
                    : null}
                  {session.ip_address ? ` · IP ${session.ip_address}` : null}
                </p>
              </div>
              {session.is_current ? (
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  {t("current")}
                </span>
              ) : (
                <Button
                  variant="outline"
                  className="min-h-11 rounded-md sm:min-h-9"
                  loading={revoke.isPending && revoke.variables === session.id}
                  disabled={revoke.isPending}
                  onClick={() => revoke.mutate(session.id)}
                  aria-label={t("signOutDevice", { device: nameOf(session) })}
                >
                  {t("signOut")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {!showAll && sessions.length > SHOWN_FIRST ? (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="min-h-11 w-full border-t border-[#eee8de] text-sm font-semibold text-[#123b70] hover:bg-[#fbfaf7]"
        >
          {t("showAll", { count: sessions.length })}
        </button>
      ) : null}
    </>
  );
}
