"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Loader2,
  RefreshCw,
  TriangleAlert,
  Unplug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  connectSepay,
  disconnectSepay,
  getSepayStatus,
  sepayQueryKey,
  syncSepay,
} from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

/**
 * Optional auto-reconciliation: the owner pastes their SePay API token, HeyRoom
 * reads new incoming transfers and confirms the bills they pay. Without it the
 * owner confirms transfers by hand.
 */
export function SepayConnectCard() {
  const t = useTranslations("billing.sepay");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [token, setToken] = useState("");
  const status = useQuery({
    queryKey: sepayQueryKey,
    queryFn: ({ signal }) => getSepayStatus(signal),
  });
  const apply = async (message: string) => {
    toast.success(message);
    setToken("");
    await queryClient.invalidateQueries({ queryKey: sepayQueryKey });
  };
  const connect = useMutation({
    mutationFn: () => connectSepay(token.trim()),
    onSuccess: () => apply(t("connectedToast")),
    onError: (error: unknown) => toast.apiError(error, t("connectError")),
  });
  const disconnect = useMutation({
    mutationFn: disconnectSepay,
    onSuccess: () => apply(t("disconnectedToast")),
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const sync = useMutation({
    mutationFn: syncSepay,
    onSuccess: () => apply(t("syncedToast")),
    onError: (error: unknown) => toast.apiError(error, t("actionError")),
  });
  const data = status.data?.data;

  return (
    <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 bg-gradient-to-r from-indigo-50 to-white p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Bot className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900">{t("title")}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">{t("intro")}</p>
          </div>
        </div>
        {data?.connected && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${data.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
          >
            {data.status === "ACTIVE" ? (
              <CheckCircle2 className="size-3.5" aria-hidden />
            ) : (
              <TriangleAlert className="size-3.5" aria-hidden />
            )}
            {data.status === "ACTIVE" ? t("active") : t("error")}
          </span>
        )}
      </div>
      <div className="p-5">
        {status.isLoading ? (
          <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
        ) : data?.connected ? (
          <div className="space-y-4">
            <dl className="grid gap-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-slate-500">{t("token")}</dt>
                <dd className="font-mono font-semibold">••••{data.token_hint}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t("lastSync")}</dt>
                <dd className="font-semibold">
                  {data.last_synced_at ? fmt.dateTime(data.last_synced_at) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">{t("matched")}</dt>
                <dd className="font-semibold text-emerald-700">{data.matched_count}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t("unmatched")}</dt>
                <dd className="font-semibold text-amber-700">{data.unmatched_count}</dd>
              </div>
            </dl>
            {data.last_error && (
              <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
                {t.has(`errors.${data.last_error}`)
                  ? t(`errors.${data.last_error}`)
                  : data.last_error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="rounded-full"
                disabled={sync.isPending}
                onClick={() => sync.mutate()}
                leftIcon={
                  sync.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <RefreshCw className="size-4" />
                  )
                }
              >
                {t("syncNow")}
              </Button>
              <Button
                variant="outline"
                className="rounded-full text-rose-700"
                disabled={disconnect.isPending}
                onClick={() => disconnect.mutate()}
                leftIcon={<Unplug className="size-4" />}
              >
                {t("disconnect")}
              </Button>
            </div>
            {data.status === "ERROR" && (
              <ConnectForm
                token={token}
                setToken={setToken}
                pending={connect.isPending}
                onSubmit={() => connect.mutate()}
              />
            )}
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
            <ol className="space-y-2 text-sm text-slate-700">
              {[t("step1"), t("step2"), t("step3")].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {index + 1}
                  </span>
                  <span className="leading-6">{step}</span>
                </li>
              ))}
              <li>
                <a
                  href="https://my.sepay.vn"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:underline"
                >
                  my.sepay.vn <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </li>
            </ol>
            <ConnectForm
              token={token}
              setToken={setToken}
              pending={connect.isPending}
              onSubmit={() => connect.mutate()}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function ConnectForm({
  token,
  setToken,
  pending,
  onSubmit,
}: {
  token: string;
  setToken: (value: string) => void;
  pending: boolean;
  onSubmit: () => void;
}) {
  const t = useTranslations("billing.sepay");
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Input
        id="sepay-token"
        type="password"
        autoComplete="off"
        label={t("tokenLabel")}
        placeholder={t("tokenPlaceholder")}
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      <p className="text-xs leading-5 text-slate-500">{t("privacy")}</p>
      <Button
        type="submit"
        className="rounded-full"
        disabled={token.trim().length < 20 || pending}
        leftIcon={
          pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <KeyRound className="size-4" />
          )
        }
      >
        {t("connect")}
      </Button>
    </form>
  );
}
