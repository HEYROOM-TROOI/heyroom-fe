"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useListPaymentReminders } from "@/api/endpoints/payment-reminder";
import type { PaymentReminder } from "@/api/models/paymentReminder";
import type { Room } from "@/api/models/room";
import { PhoneLink } from "@/components/incidents/incident-ui";
import { ReminderAction } from "@/components/payments/ReminderAction";
import { Link } from "@/i18n/navigation";
import {
  debtByRoom,
  groupBlocks,
  layoutBlock,
  paintKey,
  type MapBlock,
} from "@/lib/building-map";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { BuildingScene, ROOM_PAINT } from "./BuildingScene";

const STATUSES = ["OCCUPIED", "VACANT", "RESERVED", "MAINTENANCE"] as const;
type Status = (typeof STATUSES)[number];
type Filter = Status | "UNPAID";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/50 focus-visible:ring-offset-1";

const countOf = (rooms: Room[], status: Status) =>
  rooms.filter((room) => room.status === status).length;

function Swatch({ paint, className }: { paint: string | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block shrink-0 rounded-[3px]", className)}
      style={{ backgroundColor: ROOM_PAINT[paint ?? ""]?.front ?? "#e2e8f0" }}
    />
  );
}

/** The landlord's houses in 3D: pick a house, a floor, then a room. */
export function BuildingMap({
  rooms,
  propertyId,
  propertyNames,
  href,
}: {
  rooms: Room[];
  /** Set when the dashboard shows one property only. */
  propertyId?: string;
  propertyNames: Map<string, string>;
  /** Builds a link inside the landlord workspace. */
  href: (path: string, params?: Record<string, string>) => string;
}) {
  const t = useTranslations("dashboard.overview.buildingMap");
  const tRooms = useTranslations("rooms");
  const [blockKey, setBlockKey] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter | null>(null);
  // ponytail: the 100 oldest unpaid bills, like the 100-room cap of the map; more need paging here.
  const unpaid = useListPaymentReminders(
    { page: "1", pageSize: "100", ...(propertyId ? { property_id: propertyId } : {}) },
    { query: { staleTime: 30_000 } },
  );
  const bills = unpaid.data?.data?.rows ?? [];
  const debts = debtByRoom(bills);
  const colorOf = (room: Room, by: Filter | null) =>
    paintKey(room.status, debts.get(room.id), by);

  const blocks = useMemo(
    () => groupBlocks(rooms).sort((a, b) => b.rooms.length - a.rooms.length),
    [rooms],
  );
  const active = blocks.find((block) => block.key === blockKey) ?? blocks[0];

  // Building names matter only when one property has several of them.
  const split = blocks.some((block, index) =>
    blocks.some((other, at) => at !== index && other.propertyId === block.propertyId),
  );
  const buildings = useGetBuildings(
    { page: 1, pageSize: 100 },
    { query: { enabled: split, staleTime: 60_000 } },
  );
  const nameOf = (block: MapBlock<Room>) => {
    const property = propertyNames.get(block.propertyId) ?? t("unnamed");
    if (!split || !block.buildingId) return property;
    const building = buildings.data?.data?.rows?.find((row) => row.id === block.buildingId);
    return building ? `${property} · ${building.name}` : property;
  };

  if (!active) return null;

  return (
    <div>
      {blocks.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto border-b border-slate-100 px-5 py-3">
          {blocks.map((block) => (
            <li key={block.key} className="shrink-0">
              <button
                type="button"
                aria-pressed={block.key === active.key}
                onClick={() => setBlockKey(block.key)}
                className={cn(
                  "flex h-16 w-56 items-center gap-2.5 rounded-md border px-2.5 text-left transition-colors",
                  focusRing,
                  block.key === active.key
                    ? "border-[#0f7b5f] bg-emerald-50/60"
                    : "border-slate-200 bg-white hover:bg-slate-50",
                )}
              >
                <BuildingScene
                  plan={layoutBlock(block.rooms)}
                  paintOf={(room) => colorOf(room, null)}
                  mini
                  className="h-12 w-14 shrink-0"
                />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-xs leading-4 font-semibold text-slate-900">
                    {nameOf(block)}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {t("occupied", {
                      occupied: countOf(block.rooms, "OCCUPIED"),
                      total: block.rooms.length,
                    })}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div
        role="group"
        aria-label={t("filterLabel")}
        className="flex flex-wrap gap-2 px-5 pt-4"
      >
        {([null, "UNPAID", ...STATUSES] as const).map((status) => {
          const count = active.rooms.filter((room) => colorOf(room, status)).length;
          return (
            <button
              key={status ?? "all"}
              type="button"
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
                focusRing,
                filter === status
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {status ? <Swatch paint={status} className="size-3" /> : null}
              {status === null
                ? t("all")
                : status === "UNPAID"
                  ? t("unpaid")
                  : tRooms(`rooms.status.${status}`)}
              <span className={filter === status ? "text-slate-300" : "text-slate-500"}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
      {unpaid.isError ? (
        <p role="status" className="px-5 pt-2 text-xs text-amber-700">
          {t("unpaidError")}{" "}
          <button
            type="button"
            onClick={() => void unpaid.refetch()}
            className={cn("rounded font-semibold underline", focusRing)}
          >
            {t("retry")}
          </button>
        </p>
      ) : null}

      <House
        key={active.key}
        block={active}
        name={nameOf(active)}
        filter={filter}
        paintOf={(room) => colorOf(room, filter)}
        bills={bills}
        hours={unpaid.data?.data?.manual_interval_hours ?? 0}
        href={href}
      />
    </div>
  );
}

function House({
  block,
  name,
  filter,
  paintOf,
  bills,
  hours,
  href,
}: {
  block: MapBlock<Room>;
  name: string;
  filter: Filter | null;
  paintOf: (room: Room) => string | null;
  bills: PaymentReminder[];
  /** Hours between two reminders by hand. */
  hours: number;
  href: (path: string, params?: Record<string, string>) => string;
}) {
  const t = useTranslations("dashboard.overview.buildingMap");
  const tRooms = useTranslations("rooms");
  const fmt = useFormat();
  const plan = useMemo(() => layoutBlock(block.rooms), [block.rooms]);
  // A one-floor house has nothing to lift off, so its rooms show at once.
  const onlyFloor = plan.floors.length === 1 ? plan.floors[0] : undefined;
  // undefined = whole house, null = rooms saved without a floor.
  const [floor, setFloor] = useState<number | null | undefined>(onlyFloor?.floor);
  const [roomId, setRoomId] = useState<string | null>(null);
  const selectedRow = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (roomId) selectedRow.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [roomId]);

  const openFloor =
    onlyFloor ??
    (floor === undefined ? undefined : plan.floors.find((entry) => entry.floor === floor));
  const openLevel = openFloor
    ? (plan.levels.find((level) => level.floor === openFloor.floor)?.level ?? null)
    : null;
  const isLit = (room: Room) => paintOf(room) !== null;
  const billsOf = (room: Room) => bills.filter((bill) => bill.room_id === room.id);
  const owed = (list: PaymentReminder[]) =>
    list.reduce((sum, bill) => sum + bill.remaining_amount, 0);
  const floorName = (value: number | null) =>
    value === null ? t("noFloor") : t("floor", { floor: value });

  const pick = (next: number | null | undefined, room?: Room) => {
    setFloor(next);
    setRoomId(room?.id ?? null);
  };

  const scope = openFloor?.rooms ?? plan.floors.flatMap((entry) => entry.rooms);
  const listed = scope.filter(isLit);
  const scopeOwed = owed(scope.flatMap(billsOf));

  return (
    <div className="grid gap-4 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-3 md:flex-row">
        {onlyFloor ? null : (
          <ul className="flex shrink-0 gap-2 overflow-x-auto md:max-h-[420px] md:w-36 md:flex-col md:overflow-y-auto">
            {[...plan.floors]
              .sort((a, b) =>
                a.floor === null ? 1 : b.floor === null ? -1 : b.floor - a.floor,
              )
              .map((entry) => {
                const isOpen = openFloor === entry;
                const lit = entry.rooms.filter(isLit).length;
                return (
                  <li key={entry.floor ?? "none"} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={isOpen}
                      onClick={() => pick(isOpen ? undefined : entry.floor)}
                      className={cn(
                        "w-32 rounded-md border px-3 py-2 text-left transition-colors md:w-full",
                        focusRing,
                        isOpen
                          ? "border-slate-900 bg-slate-50"
                          : "border-transparent hover:bg-slate-50",
                      )}
                    >
                      <span className="block text-sm font-semibold text-slate-900">
                        {floorName(entry.floor)}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {filter
                          ? t("matching", {
                              count: lit,
                              status: (filter === "UNPAID"
                                ? t("unpaid")
                                : tRooms(`rooms.status.${filter}`)
                              ).toLowerCase(),
                            })
                          : t("occupied", {
                              occupied: countOf(entry.rooms, "OCCUPIED"),
                              total: entry.rooms.length,
                            })}
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1" aria-hidden="true">
                        {entry.rooms.map((room) => (
                          <Swatch
                            key={room.id}
                            paint={paintOf(room)}
                            className="h-1.5 w-2.5"
                          />
                        ))}
                      </span>
                    </button>
                  </li>
                );
              })}
          </ul>
        )}
        <div className="relative min-w-0 flex-1 overflow-hidden rounded-md border border-slate-100 bg-slate-50 bg-[linear-gradient(#e2e8f080_1px,transparent_1px),linear-gradient(90deg,#e2e8f080_1px,transparent_1px)] bg-size-[28px_28px]">
          <p className="absolute top-3 right-3 text-xs text-slate-500">
            {openLevel === null ? t("hintFloor") : t("hintRoom")}
          </p>
          <BuildingScene
            plan={plan}
            openLevel={openLevel}
            selectedId={roomId}
            paintOf={paintOf}
            onPick={pick}
            className="h-[300px] w-full px-2 pt-8 pb-2 md:h-[420px]"
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-col">
        {onlyFloor ? null : (
          <button
            type="button"
            onClick={() => pick(undefined)}
            className={cn(
              "mb-1 inline-flex items-center gap-1.5 self-start rounded-md py-1 text-xs font-medium text-slate-600 hover:text-slate-900",
              focusRing,
              // Keeps its place so the panel does not jump when a floor opens.
              !openFloor && "invisible",
            )}
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {t("wholeHouse")}
          </button>
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-slate-900">
              {openFloor && !onlyFloor ? floorName(openFloor.floor) : name}
            </h3>
            <p className="text-xs text-slate-500">
              {t("occupied", {
                occupied: countOf(scope, "OCCUPIED"),
                total: scope.length,
              })}
              {scopeOwed > 0 ? (
                <span className="block font-medium text-[#b5352b]">
                  {t("owes", { amount: fmt.vnd(scopeOwed) })}
                </span>
              ) : null}
            </p>
          </div>
          <Link
            href={href(`/properties/${block.propertyId}/rooms/create`, {
              ...(block.buildingId ? { buildingId: block.buildingId } : {}),
              ...(openFloor && openFloor.floor !== null
                ? { floor: String(openFloor.floor) }
                : {}),
            })}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50",
              focusRing,
            )}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t("addRoom")}
          </Link>
        </div>

        {listed.length === 0 ? (
          <p className="mt-3 rounded-md bg-slate-50 px-3 py-4 text-sm text-slate-500">
            {filter === "UNPAID" ? t("noUnpaid") : t("noMatch")}
          </p>
        ) : (
          <ul className="mt-3 max-h-[360px] space-y-1 overflow-y-auto pr-1">
            {listed.map((room) => {
              const chosen = room.id === roomId;
              const roomBills = billsOf(room);
              return (
                <li
                  key={room.id}
                  ref={chosen ? selectedRow : undefined}
                  className={cn(
                    "rounded-md border",
                    chosen ? "border-orange-300 bg-orange-50/40" : "border-slate-100",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={chosen}
                    onClick={() => (chosen ? setRoomId(null) : pick(room.floor, room))}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left hover:bg-slate-50",
                      focusRing,
                    )}
                  >
                    <Swatch paint={paintOf(room)} className="size-3" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">
                        {room.name}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {tRooms(`rooms.status.${room.status}`)}
                        {roomBills.length ? (
                          <span className="block font-medium text-[#b5352b]">
                            {t("owes", { amount: fmt.vnd(owed(roomBills)) })}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-slate-700">
                      {fmt.vnd(room.monthly_rent)}
                    </span>
                  </button>
                  {chosen ? (
                    <div className="px-3 pb-3">
                      <p className="text-xs text-slate-600">
                        {[
                          floorName(room.floor),
                          room.area_m2 ? `${fmt.number(Number(room.area_m2))} m²` : null,
                          t("capacity", { count: room.capacity }),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {roomBills.map((bill) => (
                        <UnpaidBill key={bill.bill_id} bill={bill} hours={hours} href={href} />
                      ))}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Link
                          href={href(`/rooms/${room.id}`)}
                          className={cn(
                            "inline-flex h-9 items-center rounded-md bg-[#2563eb] px-3 text-sm font-medium text-white hover:bg-[#1d4ed8]",
                            focusRing,
                          )}
                        >
                          {t("viewRoom")}
                        </Link>
                        {room.status === "VACANT" ? (
                          <Link
                            href={href("/property-listings/create")}
                            className={cn(
                              "inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50",
                              focusRing,
                            )}
                          >
                            {t("postListing")}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function UnpaidBill({
  bill,
  hours,
  href,
}: {
  bill: PaymentReminder;
  hours: number;
  href: (path: string) => string;
}) {
  const t = useTranslations("billing.reminders");
  const fmt = useFormat();
  return (
    <div className="mt-2 rounded-md border border-[#f3c9c4] bg-white p-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-medium text-slate-900">
          {bill.resident_name}
        </span>
        <Link
          href={href(`/bills/${bill.bill_id}`)}
          className={cn(
            "shrink-0 rounded text-sm font-semibold text-slate-900 hover:underline",
            focusRing,
          )}
        >
          {fmt.vnd(bill.remaining_amount)}
        </Link>
      </div>
      <p className="mt-0.5 text-xs text-slate-600">
        {bill.state === "OVERDUE"
          ? t("state.OVERDUE", { days: bill.days_overdue })
          : t(`state.${bill.state}`)}
        {" · "}
        {t("due", { date: fmt.date(bill.due_date) })}
      </p>
      <p className="mt-0.5 text-xs text-slate-500">
        {bill.last_reminder_at
          ? t("lastReminder", {
              count: bill.reminders_sent,
              time: fmt.dateTime(bill.last_reminder_at),
            })
          : t("neverReminded")}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <ReminderAction row={bill} hours={hours} />
        {bill.resident_phone ? <PhoneLink phone={bill.resident_phone} /> : null}
      </div>
    </div>
  );
}
