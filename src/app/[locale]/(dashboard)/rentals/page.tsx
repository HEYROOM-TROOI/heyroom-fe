"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Inbox, UserPlus } from "lucide-react";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetRooms } from "@/api/endpoints/room";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link, useRouter } from "@/i18n/navigation";
import {
  openWalkInRental,
  RENTALS_QUERY_KEY,
  useRentals,
  type RentalProcess,
} from "@/lib/api/rentals";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";

type Tab = "action" | "waiting" | "done";

/** Owner queue: every rental request with its current checkpoint, oldest action first. */
export default function OwnerRentalsPage() {
  const t = useTranslations("contracts.rentals");
  const query = useRentals("owner");
  const data = query.data?.data;
  const [tab, setTab] = useState<Tab>("action");
  const [walkInOpen, setWalkInOpen] = useState(false);
  const groups = useMemo(() => {
    const rows = data?.rows ?? [];
    const yourTurn = (row: RentalProcess) =>
      row.steps.some((step) => step.state === "current");
    return {
      action: rows.filter((row) => row.status === "IN_PROGRESS" && yourTurn(row)),
      waiting: rows.filter((row) => row.status === "IN_PROGRESS" && !yourTurn(row)),
      done: rows.filter((row) => row.status === "COMPLETED"),
    };
  }, [data]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[.16em] text-[#b85e15] uppercase">
            {t("ownerEyebrow")}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">{t("listTitle")}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{t("listSubtitle")}</p>
        </div>
        <Button
          className="rounded-full"
          onClick={() => setWalkInOpen(true)}
          leftIcon={<UserPlus className="size-4" />}
        >
          {t("walkIn.open")}
        </Button>
      </header>

      <div role="tablist" className="flex flex-wrap gap-2">
        {(["action", "waiting", "done"] as const).map((key) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
              tab === key
                ? "border-[#123b70] bg-[#123b70] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
            )}
          >
            {t(`tabs.${key}`)}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs",
                tab === key ? "bg-white/20" : "bg-slate-100 text-slate-600",
              )}
            >
              {groups[key].length}
            </span>
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      ) : groups[tab].length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Inbox className="size-8 text-slate-400" aria-hidden />
          <p className="font-semibold text-slate-800">{t(`empty.${tab}`)}</p>
          <p className="max-w-md text-sm text-slate-500">{t("empty.hint")}</p>
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {groups[tab].map((row) => (
            <RentalCard key={row.id} rental={row} />
          ))}
        </ul>
      )}

      <WalkInDialog open={walkInOpen} onOpenChange={setWalkInOpen} />
    </div>
  );
}

function RentalCard({ rental }: { rental: RentalProcess }) {
  const t = useTranslations("contracts.rentals");
  const fmt = useFormat();
  const done = rental.steps.filter((step) => step.state === "done").length;
  const current = rental.steps.find((step) => step.key === rental.current_step);
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#123b70]/40 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{rental.tenant.name}</p>
          <p className="mt-0.5 truncate text-sm text-slate-600">
            {rental.room?.name ?? "—"} · {rental.property.name}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {t(`request.types.${rental.request_type}`)}
        </span>
      </div>
      <div>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            {current
              ? `${t(`steps.${current.key}.label`)} · ${t(`states.${current.state}`)}`
              : t(`badge.${rental.status}`)}
          </span>
          <span>
            {t("progress", {
              done,
              total: rental.steps.filter((step) => step.state !== "soon").length,
            })}
          </span>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {rental.steps.map((step) => (
            <span
              key={step.key}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                step.state === "done" && "bg-[#123b70]",
                step.state === "current" && "bg-[#b85e15]",
                step.state === "waiting" && "bg-amber-400",
                (step.state === "upcoming" || step.state === "soon") && "bg-slate-200",
              )}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <span>{t("sentAt", { time: fmt.dateTime(rental.created_at) })}</span>
        <Link
          href={`/rentals/${rental.id}`}
          data-rumi="request-open"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
        >
          {t("openProcess")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </li>
  );
}

function WalkInDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("contracts.rentals.walkIn");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [propertyId, setPropertyId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [contact, setContact] = useState("");
  const [fullName, setFullName] = useState("");
  const [moveIn, setMoveIn] = useState("");
  const properties =
    useGetProperties(
      { page: 1, pageSize: 100, status: "ACTIVE" },
      { query: { enabled: open } },
    ).data?.data?.rows ?? [];
  const rooms = (
    useGetRooms(
      { page: 1, pageSize: 100, property_id: propertyId || undefined },
      { query: { enabled: open && Boolean(propertyId) } },
    ).data?.data?.rows ?? []
  ).filter((room) => room.status === "VACANT");
  const isEmail = contact.includes("@");
  const submit = useMutation({
    mutationFn: () =>
      openWalkInRental({
        room_id: roomId,
        ...(isEmail ? { email: contact.trim() } : { phone: contact.trim() }),
        ...(fullName.trim() ? { full_name: fullName.trim() } : {}),
        ...(moveIn ? { move_in_date: moveIn } : {}),
      }),
    onSuccess: async (response) => {
      const data = response.data!;
      toast.success(data.invited ? t("invitedToast") : t("openedToast"));
      await queryClient.invalidateQueries({ queryKey: RENTALS_QUERY_KEY });
      onOpenChange(false);
      router.push(`/rentals/${data.id}`);
    },
    onError: (error: unknown) => toast.apiError(error, t("error")),
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-2 space-y-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-secondary)]">
            {t("property")}
            <select
              value={propertyId}
              onChange={(event) => {
                setPropertyId(event.target.value);
                setRoomId("");
              }}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal"
            >
              <option value="">{t("propertyPlaceholder")}</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-secondary)]">
            {t("room")}
            <select
              value={roomId}
              disabled={!propertyId}
              onChange={(event) => setRoomId(event.target.value)}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal disabled:bg-slate-50"
            >
              <option value="">
                {propertyId && !rooms.length ? t("noVacantRoom") : t("roomPlaceholder")}
              </option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>
          <Input
            id="walkin-contact"
            label={`${t("contact")} *`}
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder={t("contactPlaceholder")}
            autoComplete="off"
          />
          <p className="-mt-2 text-xs text-slate-500">
            {isEmail ? t("emailHint") : t("phoneHint")}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="walkin-name"
              label={t("name")}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
            <Input
              id="walkin-movein"
              type="date"
              label={t("moveIn")}
              value={moveIn}
              onChange={(event) => setMoveIn(event.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => onOpenChange(false)}
            >
              {t("cancel")}
            </Button>
            <Button
              className="rounded-full"
              disabled={!roomId || contact.trim().length < 6 || submit.isPending}
              onClick={() => submit.mutate()}
            >
              {t("submit")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
