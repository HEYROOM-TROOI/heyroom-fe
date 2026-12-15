"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Check, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { billingQueryKeys, getPaymentAccounts } from "@/lib/api/billing";
import { useLegalProfile } from "@/lib/api/profile";
import { useManagedPropertyListings } from "@/lib/api/property-listings";
import { workspaceHref } from "@/lib/auth/workspace-routes";

/**
 * New owners see what is still missing before tenants can rent and pay online.
 * Every step is derived from data that already exists; the card hides itself once all are done.
 */
export function OwnerOnboardingChecklist({
  roomCount,
  roomsLoading,
}: {
  roomCount: number;
  roomsLoading: boolean;
}) {
  const t = useTranslations("dashboard.overview.ownerOnboarding");
  const legal = useLegalProfile();
  const accounts = useQuery({
    queryKey: billingQueryKeys.paymentAccounts,
    queryFn: ({ signal }) => getPaymentAccounts(signal),
    staleTime: 60_000,
  });
  const listings = useManagedPropertyListings({ page: 1, pageSize: 1, status: "PUBLISHED" });
  if (legal.isLoading || accounts.isLoading || listings.isLoading || roomsLoading) return null;

  const steps = [
    { key: "legal", done: Boolean(legal.data?.data?.complete), href: "/account/legal" },
    {
      key: "property",
      done: roomCount > 0,
      href: workspaceHref("owner", "/properties/create"),
    },
    {
      key: "payout",
      done: (accounts.data?.data?.rows.length ?? 0) > 0,
      href: workspaceHref("owner", "/payment-accounts"),
    },
    {
      key: "listing",
      done: (listings.data?.data?.count ?? 0) > 0,
      href: workspaceHref("owner", "/property-listings/create"),
    },
  ] as const;
  const doneCount = steps.filter((step) => step.done).length;
  if (doneCount === steps.length) return null;

  return (
    <section className="rounded-2xl border border-[#123b70]/15 bg-gradient-to-br from-white to-[#123b70]/[0.03] p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{t("title")}</h2>
          <p className="mt-1 text-sm text-slate-600">{t("subtitle")}</p>
        </div>
        <p className="text-sm font-semibold text-[#123b70]">
          {t("progress", { done: doneCount, total: steps.length })}
        </p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        <div
          className="h-full rounded-full bg-[#123b70] transition-[width] duration-700"
          style={{ width: `${(doneCount / steps.length) * 100}%` }}
        />
      </div>
      <ol className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.key}>
            <Link
              href={step.href}
              className={`group flex h-full items-start gap-3 rounded-xl border p-4 transition-colors ${step.done ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 bg-white hover:border-[#123b70]/40"}`}
            >
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${step.done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                {step.done ? <Check className="size-4" aria-hidden /> : index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-900">
                  {t(`steps.${step.key}.title`)}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                  {step.done ? t("done") : t(`steps.${step.key}.body`)}
                </span>
              </span>
              {!step.done && (
                <ChevronRight
                  className="mt-1 size-4 shrink-0 text-slate-400 group-hover:text-[#123b70]"
                  aria-hidden
                />
              )}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
