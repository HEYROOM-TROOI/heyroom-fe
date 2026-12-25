"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { PanelLeftClose, PanelLeftOpen, Printer, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { RentalProcess, RentalStepKey } from "@/lib/api/rentals";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { RentalStepper } from "@/components/rentals/RentalStepper";

/**
 * Shared owner/tenant layout of one rental: a one-line heading, a "Chi tiết"
 * toggle that opens the full rental information as a left column (1/3), the
 * checkpoint line and the active step panel in the remaining width.
 */
export function RentalWorkspace({
  rental,
  title,
  meta,
  badge,
  selected,
  onSelect,
  banner,
  stickyTopClass = "lg:top-6",
  children,
}: {
  rental: RentalProcess;
  title: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  selected: RentalStepKey;
  onSelect: (key: RentalStepKey) => void;
  banner?: ReactNode;
  stickyTopClass?: string;
  children: ReactNode;
}) {
  const t = useTranslations("contracts.rentals");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          {meta && <p className="text-sm text-slate-600">{meta}</p>}
        </div>
        {badge}
      </header>

      <div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="rental-details"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#123b70]/40 hover:text-[#123b70]"
        >
          {open ? (
            <PanelLeftClose className="size-4" aria-hidden />
          ) : (
            <PanelLeftOpen className="size-4" aria-hidden />
          )}
          {open ? t("details.hide") : t("details.show")}
        </button>
      </div>

      <div
        className={cn(
          "grid items-start gap-6 lg:gap-8",
          open && "lg:grid-cols-[minmax(300px,1fr)_minmax(0,2fr)]",
        )}
      >
        {open && (
          <aside
            id="rental-details"
            aria-label={t("details.title")}
            className={cn(
              "animate-in fade-in slide-in-from-left-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm duration-300 motion-reduce:animate-none lg:sticky lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto",
              stickyTopClass,
            )}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-[.12em] text-[#b85e15] uppercase">
                {t("details.title")}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("details.hide")}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <RentalDetails rental={rental} />
          </aside>
        )}

        <div className="flex min-w-0 flex-col gap-6">
          <section data-rumi="rental-steps" aria-label={t("stepperAria")} className="pt-1">
            <RentalStepper steps={rental.steps} selected={selected} onSelect={onSelect} />
          </section>
          {banner}
          {children}
        </div>
      </div>
    </div>
  );
}

function RentalDetails({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const ts = useTranslations("contracts.contracts.statuses");
  const fmt = useFormat();
  const contract = rental.contract;
  const isOwner = rental.viewer !== "tenant";
  const sections: { title: string; rows: [string, ReactNode][] }[] = [
    {
      title: t("details.room"),
      rows: [
        [
          t("details.roomName"),
          rental.room ? `${rental.room.name} · ${rental.property.name}` : rental.property.name,
        ],
        [t("details.address"), rental.property.address],
        [t("details.area"), rental.room?.area_m2 ? `${rental.room.area_m2} m²` : null],
        [
          t("details.capacity"),
          rental.room ? t("details.people", { count: rental.room.capacity }) : null,
        ],
        [t("details.listedRent"), rental.room ? fmt.vnd(rental.room.monthly_rent) : null],
      ],
    },
    isOwner
      ? {
          title: t("details.tenant"),
          rows: [
            [t("details.name"), rental.tenant.name],
            [t("details.phone"), rental.tenant.phone],
            [t("details.email"), rental.tenant.email],
            [
              t("details.legal"),
              rental.tenant.legal_complete
                ? t("details.legalComplete")
                : t("details.legalMissing"),
            ],
          ],
        }
      : {
          title: t("details.owner"),
          rows: [
            [t("details.name"), rental.owner?.name],
            [
              t("details.phone"),
              rental.owner?.phone && rental.inquiry_status !== "PENDING" ? (
                <a
                  href={`tel:${rental.owner.phone}`}
                  className="text-[#123b70] hover:underline"
                >
                  {rental.owner.phone}
                </a>
              ) : null,
            ],
          ],
        },
    {
      title: t("details.request"),
      rows: [
        [t("request.type"), t(`request.types.${rental.request_type}`)],
        [t("request.sentAt"), fmt.dateTime(rental.created_at)],
        [
          t("request.preferredAt"),
          rental.preferred_at ? fmt.dateTime(rental.preferred_at) : null,
        ],
        [t("request.moveIn"), rental.move_in_date ? fmt.date(rental.move_in_date) : null],
        [t("request.occupants"), rental.occupant_count ? String(rental.occupant_count) : null],
        [t("request.message"), rental.message],
        [t("details.ownerNote"), rental.owner_note],
      ],
    },
  ];
  if (contract && (isOwner || contract.status !== "DRAFT"))
    sections.push({
      title: t("details.contract"),
      rows: [
        [t("terms.number"), contract.contract_number],
        [t("details.status"), ts(contract.status)],
        [t("terms.rent"), fmt.vnd(contract.monthly_rent)],
        [t("terms.deposit"), fmt.vnd(contract.deposit_amount)],
        [
          t("details.term"),
          `${fmt.date(contract.start_date)} – ${contract.end_date ? fmt.date(contract.end_date) : t("terms.noEnd")}`,
        ],
        [t("terms.paymentDay"), t("terms.paymentDayValue", { day: contract.payment_day })],
        [t("details.signedAt"), contract.signed_at ? fmt.dateTime(contract.signed_at) : null],
      ],
    });

  return (
    <div className="mt-4 divide-y divide-slate-100">
      {sections.map((section) => (
        <section key={section.title} className="py-4 first:pt-0 last:pb-0">
          <h3 className="text-sm font-semibold text-slate-900">{section.title}</h3>
          <dl className="mt-2 space-y-2 text-sm">
            {section.rows
              .filter(([, value]) => value !== null && value !== undefined && value !== "")
              .map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3"
                >
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-medium break-words text-slate-900">{value}</dd>
                </div>
              ))}
          </dl>
        </section>
      ))}
      {contract && (isOwner || contract.status !== "DRAFT") && (
        <div className="pt-4">
          <Link
            href={`/print/contracts/${contract.id}`}
            target="_blank"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
          >
            <Printer className="size-4" aria-hidden /> {t("previewContract")}
          </Link>
        </div>
      )}
    </div>
  );
}
