"use client";

import { ArrowUpRight, Info, MapPin, MousePointerClick } from "lucide-react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { AiListingItem } from "@/api/models/aiListingItem";
import type { AiMyBills } from "@/api/models/aiMyBills";
import type { AiOwnerRentals } from "@/api/models/aiOwnerRentals";
import type { AiRentingContext } from "@/api/models/aiRentingContext";
import type { AiToolResult } from "@/api/models/aiToolResult";
import type { AiUnpaidRooms } from "@/api/models/aiUnpaidRooms";
import {
  guideHref,
  guideSteps,
  numberedSteps,
  type GuideId,
  type GuideParams,
} from "@/components/guide/rumi-guides";
import { useRumiGuide } from "@/components/guide/rumi-guide-store";
import { useMessagingDock } from "@/components/messaging/messaging-dock";
import type { AppLocale } from "@/i18n/routing";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useFormat } from "@/lib/i18n/use-format";
import { formatVND } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

export type RefusalCode = "OUT_OF_SCOPE" | "NO_DATA" | "NOT_PERMITTED" | "NEEDS_CLARIFICATION";

export interface UiMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  toolResults?: AiToolResult[];
  refusal?: RefusalCode | null;
}

function rentRange(
  item: { min_rent: number | null; max_rent: number | null },
  locale: AppLocale,
) {
  if (item.min_rent == null && item.max_rent == null) return null;
  if (item.min_rent != null && item.max_rent != null && item.min_rent !== item.max_rent) {
    return `${formatVND(item.min_rent, locale)} – ${formatVND(item.max_rent, locale)}`;
  }
  return formatVND(item.min_rent ?? item.max_rent, locale);
}

const PRIMARY =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#b85e15] px-4 text-sm font-semibold text-white transition hover:bg-[#9c4e10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
const CHIP =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#d9d2c5] bg-white px-4 text-sm font-medium text-[#123b70] transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

/** "Rumi, hướng dẫn trực tiếp": closes the panel, then Rumi walks to each place on the page and points at it. */
function GuideButton({ guide, params }: { guide: GuideId; params: GuideParams }) {
  const t = useTranslations("assistant.guide");
  const router = useRouter();
  const pathname = usePathname();
  return (
    <button
      type="button"
      onClick={() => {
        useMessagingDock.getState().setOpen(false);
        useRumiGuide.getState().start(guide, params);
        const href = guideHref(guide, params);
        if (href.split("?")[0] !== pathname) router.push(href);
      }}
      className={PRIMARY}
    >
      <MousePointerClick className="size-4" aria-hidden="true" />
      {t("start")}
    </button>
  );
}

function GuideCard({
  guide,
  listing,
  rentalId,
  contractId,
  billId,
  checkoutId,
}: {
  guide: GuideId;
  listing?: { slug: string; title: string } | null;
  rentalId?: string | null;
  contractId?: string | null;
  billId?: string | null | undefined;
  checkoutId?: string | null | undefined;
}) {
  const t = useTranslations("assistant.guide");
  const params = { listingSlug: listing?.slug, rentalId, contractId, billId, checkoutId };
  return (
    <section className="mt-3 rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-4">
      <h3 className="font-semibold text-slate-900">{t(`title.${guide}`)}</h3>
      {listing ? <p className="mt-0.5 text-sm text-slate-600">{listing.title}</p> : null}
      <ol className="mt-3 space-y-1.5">
        {numberedSteps(guideSteps(guide, params)).map((step, index) => (
          <li key={step.anchor} className="flex gap-2.5 text-sm leading-6 text-slate-700">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#edf3fb] text-xs font-semibold text-[#123b70]">
              {index + 1}
            </span>
            {t(`steps.${step.anchor}.name`)}
          </li>
        ))}
      </ol>
      <div className="mt-4">
        <GuideButton guide={guide} params={params} />
      </div>
    </section>
  );
}

/** What is left to pay for the room they live in; the button leads to the first bill that still needs money. */
function MyBills({ bills, withGuide }: { bills: AiMyBills["bills"]; withGuide: boolean }) {
  const t = useTranslations("assistant.bills");
  const locale = useLocale() as AppLocale;
  const fmt = useFormat();
  const toPay = bills.find((bill) => bill.to_pay > 0);
  return (
    <>
      <ul className="mt-3 grid gap-2">
        {bills.map((bill) => (
          <li key={bill.id}>
            <Link
              href={`/tenant/bills/${bill.id}`}
              className="block rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-3.5 transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-slate-900">
                  {bill.kind === "MOVE_IN"
                    ? t("moveIn")
                    : t("monthly", { period: bill.period.split("-").reverse().join("/") })}
                </span>
                <span className="font-semibold whitespace-nowrap text-[#b85e15]">
                  {formatVND(bill.to_pay, locale)}
                </span>
              </span>
              <span className="mt-0.5 block text-xs text-slate-600">
                {bill.room}
                {bill.to_pay > 0 ? (
                  <span className={bill.overdue ? "font-semibold text-red-700" : undefined}>
                    {" · "}
                    {t(bill.overdue ? "overdue" : "due", { date: fmt.date(bill.due_date) })}
                  </span>
                ) : null}
              </span>
              {bill.waiting > 0 ? (
                <span className="mt-0.5 block text-xs text-slate-600">
                  {t("waiting", { amount: formatVND(bill.waiting, locale) })}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      {withGuide && toPay ? (
        <div className="mt-3">
          <GuideButton guide="pay_bill" params={{ billId: toPay.id }} />
        </div>
      ) : null}
    </>
  );
}

const ROW =
  "block rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-3.5 transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

/** Requests and rentals of a landlord, the ones waiting for them first. */
function OwnerRentals({ data, withGuide }: { data: AiOwnerRentals; withGuide: boolean }) {
  const t = useTranslations("assistant.business");
  const ts = useTranslations("contracts.rentals.steps");
  const fmt = useFormat();
  const waiting = data.rentals.filter((rental) => rental.your_turn);
  return (
    <>
      <ul className="mt-3 grid gap-2">
        {data.rentals.map((rental) => (
          <li key={rental.id}>
            <Link href={`/owner/rentals/${rental.id}`} className={ROW}>
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-base font-semibold text-slate-900">{rental.title}</span>
                <span
                  className={`shrink-0 text-sm ${rental.your_turn ? "font-semibold text-[#b85e15]" : "text-slate-600"}`}
                >
                  {t(rental.your_turn ? "yourTurn" : "tenantTurn")}
                </span>
              </span>
              <span className="mt-0.5 block text-sm text-slate-600">
                {t("step", { step: ts(`${rental.step}.label`) })}
              </span>
              <span className="mt-0.5 block text-sm text-slate-600">
                {t(`wants.${rental.wants}`)} · {t("sent", { date: fmt.date(rental.sent_at) })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {withGuide && waiting.length > 0 ? (
          <GuideButton
            guide="handle_request"
            params={{ rentalId: waiting.length === 1 ? waiting[0]!.id : null }}
          />
        ) : null}
        {data.count > data.rentals.length ? (
          <Link href="/owner/rentals" className={CHIP}>
            {t("allRequests", { count: data.count })}
          </Link>
        ) : null}
      </div>
    </>
  );
}

/** Which rooms have not paid, the longest overdue first. */
function UnpaidRooms({ data, withGuide }: { data: AiUnpaidRooms; withGuide: boolean }) {
  const t = useTranslations("assistant.business");
  const locale = useLocale() as AppLocale;
  const fmt = useFormat();
  return (
    <>
      <p className="mt-3 text-base font-semibold text-slate-900">
        {t("total", { amount: formatVND(data.total, locale) })}
        <span className="block text-sm font-normal text-slate-600">
          {t("bills", { count: data.count })}
        </span>
      </p>
      <ul className="mt-2 grid gap-2">
        {data.bills.map((bill) => (
          <li key={bill.id}>
            <Link href={`/owner/bills/${bill.id}`} className={ROW}>
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-base font-semibold text-slate-900">{bill.room}</span>
                <span className="text-base font-semibold whitespace-nowrap text-[#b85e15]">
                  {formatVND(bill.unpaid + bill.waiting, locale)}
                </span>
              </span>
              <span className="mt-0.5 block text-sm text-slate-600">
                {t("monthly", { period: bill.period.split("-").reverse().join("/") })}
                {" · "}
                <span
                  className={bill.days_overdue > 0 ? "font-semibold text-red-700" : undefined}
                >
                  {bill.days_overdue > 0
                    ? t("late", { days: bill.days_overdue })
                    : t("due", { date: fmt.date(bill.due_date) })}
                </span>
              </span>
              {bill.waiting > 0 ? (
                <span className="mt-0.5 block text-sm text-slate-600">
                  {t("reported", { amount: formatVND(bill.waiting, locale) })}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {withGuide ? <GuideButton guide="remind_payment" params={{}} /> : null}
        {data.count > data.bills.length ? (
          <Link href="/owner/payment-reminders" className={CHIP}>
            {t("allUnpaid", { count: data.count })}
          </Link>
        ) : null}
      </div>
    </>
  );
}

function RentingContext({
  context,
  withGuide,
  onAsk,
}: {
  context: AiRentingContext;
  /** False when the same answer already has a guide card. */
  withGuide: boolean;
  onAsk?: ((text: string) => void) | undefined;
}) {
  const t = useTranslations("assistant.context");
  const ts = useTranslations("contracts.rentals.steps");
  return (
    <>
      {context.rentals.length > 0 && (
        <ul className="mt-3 grid gap-2">
          {context.rentals.map((rental) => (
            <li
              key={rental.id}
              className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-3.5"
            >
              <p className="font-semibold text-slate-900">{rental.title}</p>
              <p className="mt-0.5 text-sm text-slate-600">
                {t("step", { step: ts(`${rental.step}.label`) })}
                {" · "}
                <span
                  className={
                    rental.your_turn ? "font-semibold text-[#b85e15]" : "text-slate-500"
                  }
                >
                  {t(rental.your_turn ? "yourTurn" : "landlordTurn")}
                </span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {withGuide && rental.guide ? (
                  <GuideButton
                    guide={rental.guide}
                    params={{ rentalId: rental.id, contractId: rental.contract_id }}
                  />
                ) : null}
                <Link href={`/account/rentals/${rental.id}`} className={CHIP}>
                  {t("open")}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {onAsk && context.areas.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {context.areas.map((area) => (
            <li key={area}>
              <button
                type="button"
                onClick={() => onAsk(t("inArea", { area }))}
                className={CHIP}
              >
                <MapPin className="size-4 text-[#b85e15]" aria-hidden="true" />
                {area.replace(/^(Thành phố|Tỉnh) /, "")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Choosing a room shows the steps for it right away: no AI turn, so it also works once the daily limit is used up. */
function Listings({ items }: { items: AiListingItem[] }) {
  const [chosen, setChosen] = useState<AiListingItem | null>(null);
  return (
    <>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <ListingCard
            key={item.slug}
            item={item}
            chosen={item.slug === chosen?.slug}
            onChoose={() => setChosen(item)}
          />
        ))}
      </ul>
      {chosen ? (
        <div
          key={chosen.slug}
          ref={(card) => card?.scrollIntoView({ block: "nearest", behavior: "smooth" })}
        >
          <GuideCard guide="rent_room" listing={chosen} />
        </div>
      ) : null}
    </>
  );
}

function ListingCard({
  item,
  chosen,
  onChoose,
}: {
  item: AiListingItem;
  chosen: boolean;
  onChoose: () => void;
}) {
  const t = useTranslations("assistant.card");
  const locale = useLocale() as AppLocale;
  const rent = rentRange(item, locale);
  const area =
    item.area_range && item.area_range.min === item.area_range.max
      ? `${item.area_range.min} m²`
      : item.area_range
        ? `${item.area_range.min} – ${item.area_range.max} m²`
        : null;
  return (
    <li>
      <Link
        href={`/find-room/listing/${encodeURIComponent(item.slug)}`}
        className="group flex flex-col gap-1 border border-[#e8e2d8] bg-[#fffefa] p-3.5 transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900 group-hover:text-[#123b70]">
            {item.title}
          </span>
          <ArrowUpRight
            className="mt-0.5 size-4 shrink-0 text-slate-400 transition group-hover:text-[#123b70]"
            aria-hidden="true"
          />
        </span>
        <span className="text-xs text-slate-500">{item.address}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600">
          <span className="font-semibold text-[#b85e15]">{rent ?? t("rentContact")}</span>
          {area ? <span>{area}</span> : null}
          <span>{t("vacant", { count: item.vacant_room_count })}</span>
        </span>
      </Link>
      <button
        type="button"
        aria-pressed={chosen}
        onClick={onChoose}
        className="min-h-11 w-full border border-t-0 border-[#e8e2d8] bg-white text-sm font-semibold text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] aria-pressed:bg-[#123b70] aria-pressed:text-white"
      >
        {t(chosen ? "chosen" : "choose")}
      </button>
    </li>
  );
}

export function MessageItem({
  message,
  onAsk,
  large = false,
}: {
  message: UiMessage;
  /** Larger words, in the landlord's workspace. */
  large?: boolean;
  /** Sends a quick reply; only on the last message, while the chat can take one. */
  onAsk?: ((text: string) => void) | undefined;
}) {
  const t = useTranslations("assistant");
  const isUser = message.role === "USER";
  const displays = message.toolResults?.map((result) => result.display) ?? [];
  const cards = displays.flatMap((display) =>
    display?.type === "listing_cards"
      ? display.items
      : display?.type === "renting_context"
        ? display.listings
        : [],
  );
  const guide = displays.find((display) => display?.type === "guide");
  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div
        className={
          !isUser && large
            ? "w-full text-sm"
            : isUser
              ? "max-w-[85%] rounded-2xl rounded-br-sm bg-[#123b70] px-4 py-3 text-sm leading-6 text-white sm:max-w-[70%]"
              : "w-full max-w-[85%] text-sm sm:max-w-[75%]"
        }
      >
        <p
          className={cn(
            "whitespace-pre-line",
            !isUser && "leading-6 text-slate-800",
            large && "text-base leading-7",
          )}
        >
          {message.content}
        </p>
        {displays.map((display) =>
          display?.type === "renting_context" ? (
            <RentingContext
              key={display.type}
              context={display}
              withGuide={!guide}
              onAsk={onAsk}
            />
          ) : display?.type === "my_bills" ? (
            <MyBills key={display.type} bills={display.bills} withGuide={!guide} />
          ) : display?.type === "owner_rentals" ? (
            <OwnerRentals key={display.type} data={display} withGuide={!guide} />
          ) : display?.type === "unpaid_rooms" ? (
            <UnpaidRooms key={display.type} data={display} withGuide={!guide} />
          ) : null,
        )}
        {cards.length > 0 && <Listings items={cards} />}
        {guide?.guide ? (
          <GuideCard
            guide={guide.guide}
            listing={guide.listing}
            rentalId={guide.rental_id}
            contractId={guide.contract_id}
            billId={guide.bill_id}
            checkoutId={guide.checkout_id}
          />
        ) : null}
        {message.refusal && (
          <p className="mt-2 flex items-start gap-2 border-l-2 border-amber-400 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t(`refusal.${message.refusal}`)}
              {message.refusal === "NO_DATA" && (
                <>
                  {" "}
                  <Link
                    href="/find-room"
                    className="font-semibold underline underline-offset-2"
                  >
                    {t("unavailable.browse")}
                  </Link>
                </>
              )}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
