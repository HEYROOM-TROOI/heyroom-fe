"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AccountShell } from "@/components/account/AccountShell";
import { ChangeEmailDialog } from "@/components/account/ChangeEmailDialog";
import { ChangePasswordDialog } from "@/components/account/ChangePasswordDialog";
import { SessionList } from "@/components/account/SessionList";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { useSignInMethods } from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";

const CARD = "overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white shadow-sm";

/** Sign-in and security: email, password, signed-in devices, closing the account. */
export default function AccountSecurityPage() {
  const t = useTranslations("account.security");
  const router = useRouter();
  const email = useAuthStore((state) => state.user?.email ?? "");
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const [dialog, setDialog] = useState<"email" | "password" | null>(null);
  const { data: methods } = useSignInMethods(isHydrated && isAuthenticated);
  const hasPassword = methods?.has_password ?? true;
  const close = () => setDialog(null);

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent("/account/security")}`);
  }, [isAuthenticated, isHydrated, router]);

  return (
    <AccountShell>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{t("subtitle")}</p>

      <section className={`mt-8 ${CARD}`} aria-labelledby="sign-in-title">
        <h2 id="sign-in-title" className="px-6 pt-6 text-lg font-semibold sm:px-8">
          {t("signInTitle")}
        </h2>
        <div className="mt-2 divide-y divide-[#eee8de]">
          <Row
            label={t("emailLabel")}
            value={email || "—"}
            hint={t(hasPassword ? "emailHint" : "emailNeedsPassword")}
            action={hasPassword ? t("changeEmail") : undefined}
            onAction={() => setDialog("email")}
          />
          <Row
            label={t("passwordLabel")}
            value={hasPassword ? "••••••••••" : t("noPassword")}
            hint={t(hasPassword ? "passwordRule" : "noPasswordHint")}
            action={t(hasPassword ? "changePassword" : "setPassword")}
            onAction={() =>
              hasPassword ? setDialog("password") : router.push("/forgot-password")
            }
          />
          {methods ? (
            <Row
              label="Google"
              value={methods.google_email ?? t("googleNone")}
              hint={t(methods.google_email ? "googleHint" : "googleNoneHint")}
            />
          ) : null}
        </div>
      </section>

      <section className={`mt-6 ${CARD}`} aria-labelledby="devices-title">
        <div className="border-b border-[#eee8de] px-6 py-6 sm:px-8">
          <h2 id="devices-title" className="text-lg font-semibold">
            {t("devices.title")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{t("devices.subtitle")}</p>
        </div>
        <SessionList enabled={isHydrated && isAuthenticated} />
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-2 sm:px-8">
        <div className="max-w-md">
          <h2 className="text-sm font-semibold">{t("deleteTitle")}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{t("deleteHint")}</p>
        </div>
        <Link
          href="/delete-account"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#b42318] underline-offset-4 hover:underline"
        >
          {t("deleteAction")}
        </Link>
      </div>

      {dialog === "email" && <ChangeEmailDialog email={email} onClose={close} />}
      {dialog === "password" && <ChangePasswordDialog email={email} onClose={close} />}
    </AccountShell>
  );
}

function Row({
  label,
  value,
  hint,
  action,
  onAction,
}: {
  label: string;
  value: string;
  hint: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-8">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 font-semibold break-all">{value}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">{hint}</p>
      </div>
      {action ? (
        <Button
          variant="outline"
          className="min-h-11 self-start rounded-md sm:min-h-9 sm:min-w-36 sm:self-center"
          onClick={onAction}
        >
          {action}
        </Button>
      ) : null}
    </div>
  );
}
