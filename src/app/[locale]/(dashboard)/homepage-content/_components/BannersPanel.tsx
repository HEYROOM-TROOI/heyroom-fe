"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { BANNER_SIZES, BannerPicture, MOBILE_PIXELS } from "@/components/home/BannerGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  BANNERS_QUERY_KEY,
  deleteBanner,
  listBanners,
  saveBanner,
  saveBannerLayout,
  type Banner,
  type BannerInput,
  type BannerSize,
} from "@/lib/api/promotions";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { layoutGaps, moveTo } from "./banner-layout";
import {
  CheckboxField,
  ImageField,
  LocalizedField,
  ScheduleFields,
  useUploading,
} from "./fields";
import { scheduleState } from "./schedule";

const SIZES = Object.keys(BANNER_SIZES) as BannerSize[];
const EMPTY: BannerInput = {
  title_vi: "",
  title_en: null,
  href: "/find-room",
  size: "THIRD",
  image_file_id: null,
  mobile_image_file_id: null,
  starts_at: null,
  ends_at: null,
  is_active: true,
};

/** The API rejects unknown keys, so only editable fields go back. */
const toInput = (banner: Banner): BannerInput => {
  const input = { ...EMPTY };
  for (const key of Object.keys(EMPTY) as Array<keyof BannerInput>) {
    (input as Record<string, unknown>)[key] = banner[key];
  }
  return input;
};

type Editing = { banner?: Banner; input: BannerInput };
type Slot = { id: string; size: BannerSize };

export function BannersPanel() {
  const t = useTranslations("promotions.banners");
  const tc = useTranslations("promotions.common");
  const queryClient = useQueryClient();
  const uploading = useUploading();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const [layout, setLayout] = useState<Slot[] | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const query = useQuery({ queryKey: BANNERS_QUERY_KEY, queryFn: listBanners });
  const saved = query.data?.data ?? [];
  const byId = new Map(saved.map((banner) => [banner.id, banner]));

  // The draft holds only order and width; banners added or deleted meanwhile are folded in.
  const slots: Slot[] = [
    ...(layout ?? []).filter((slot) => byId.has(slot.id)),
    ...saved.filter((banner) => !layout?.some((slot) => slot.id === banner.id)),
  ].map(({ id, size }) => ({ id, size }));
  const dirty = slots.some(
    (slot, index) => saved[index]?.id !== slot.id || saved[index]?.size !== slot.size,
  );
  const gaps = layoutGaps(
    slots
      .filter((slot) => scheduleState(byId.get(slot.id)!) === "LIVE")
      .map(({ size }) => size),
  );
  const move = (from: number, to: number) => setLayout(moveTo(slots, from, to));
  const resize = (id: string, size: BannerSize) =>
    setLayout(slots.map((slot) => (slot.id === id ? { id, size } : slot)));

  const refresh = () => queryClient.invalidateQueries({ queryKey: BANNERS_QUERY_KEY });
  const saveLayout = useMutation({
    mutationFn: () => saveBannerLayout(slots),
    onSuccess: async () => {
      await refresh();
      setLayout(null);
      toast.success(tc("savedSite"));
    },
    onError: async (error) => {
      toast.apiError(error, tc("saveError"));
      await refresh();
    },
  });
  const save = useMutation({
    mutationFn: () => saveBanner(editing!.input, editing!.banner?.id),
    onSuccess: async () => {
      // The dialog also sets the width, so an unsaved width for this banner must not undo it.
      const { banner, input } = editing!;
      setLayout(
        (current) =>
          current?.map((slot) =>
            slot.id === banner?.id ? { id: slot.id, size: input.size } : slot,
          ) ?? null,
      );
      toast.success(tc("savedSite"));
      setEditing(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, tc("saveError")),
  });
  const remove = useMutation({
    mutationFn: () => deleteBanner(deleting!.id),
    onSuccess: async () => {
      toast.success(tc("deleted"));
      setDeleting(null);
      await refresh();
    },
    onError: (error) => toast.apiError(error, tc("deleteError")),
  });

  const input = editing?.input;
  const patch = (value: Partial<BannerInput>) =>
    setEditing((current) =>
      current ? { ...current, input: { ...current.input, ...value } } : current,
    );
  const hasImage = Boolean(input?.image_file_id || editing?.banner?.default_image);

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm leading-6 text-slate-600">{t("hint")}</p>
        <div className="flex flex-wrap items-center gap-2">
          {dirty && (
            <>
              <span className="text-sm text-slate-600">{t("layoutDirty")}</span>
              <Button
                variant="outline"
                disabled={saveLayout.isPending}
                onClick={() => setLayout(null)}
              >
                {tc("discard")}
              </Button>
              <Button loading={saveLayout.isPending} onClick={() => saveLayout.mutate()}>
                {t("saveLayout")}
              </Button>
            </>
          )}
          <Button
            variant="outline"
            leftIcon={<Plus />}
            onClick={() => setEditing({ input: { ...EMPTY } })}
          >
            {t("add")}
          </Button>
        </div>
      </div>
      {query.isError && <p className="mt-4 text-sm text-rose-700">{tc("loadError")}</p>}
      {query.isSuccess && saved.length === 0 && (
        <p className="mt-4 rounded-2xl border border-dashed p-8 text-center text-sm text-slate-600">
          {t("empty")}
        </p>
      )}
      {gaps.map(({ row, empty }) => (
        <p key={row} className="mt-3 text-sm font-medium text-amber-800">
          {t("gap", { row, part: `${Math.round((empty / 12) * 100)}%` })}
        </p>
      ))}

      <div className="@container mt-4">
        <ul className="grid gap-4 lg:grid-cols-12">
          {slots.map((slot, index) => {
            const banner = byId.get(slot.id)!;
            const title = banner.title_vi;
            const state = scheduleState(banner);
            return (
              <li
                key={slot.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", slot.id);
                  setDragged(slot.id);
                }}
                onDragEnd={() => setDragged(null)}
                onDragOver={(event) => {
                  if (!dragged) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const from = slots.findIndex((item) => item.id === dragged);
                  if (from >= 0 && from !== index) move(from, index);
                }}
                className={cn(
                  BANNER_SIZES[slot.size].span,
                  dragged === slot.id && "opacity-40",
                )}
              >
                <div
                  title={t("drag")}
                  className={cn(
                    "relative aspect-[16/10] cursor-grab overflow-hidden rounded-2xl bg-slate-200 active:cursor-grabbing lg:aspect-auto",
                    BANNER_SIZES[slot.size].height,
                  )}
                >
                  <BannerPicture banner={banner} alt={title} />
                  {state !== "LIVE" && <span className="absolute inset-0 bg-white/60" />}
                  <span className="absolute top-2 left-2 rounded-lg bg-white/95 p-1 text-slate-600 shadow-sm">
                    <GripVertical className="size-4" aria-hidden="true" />
                  </span>
                  {state !== "LIVE" && (
                    <span className="absolute top-2 right-2">
                      <Badge>{tc(`state.${state}`)}</Badge>
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label={t("sizeOf", { title })}
                    className="flex rounded-lg border bg-white p-0.5"
                  >
                    {SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={slot.size === size}
                        onClick={() => resize(slot.id, size)}
                        className={cn(
                          "h-8 rounded-md px-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#123b70]",
                          slot.size === size
                            ? "bg-[#123b70] text-white"
                            : "text-slate-600 hover:bg-slate-100",
                        )}
                      >
                        {t(`size.${size}`)}
                      </button>
                    ))}
                  </div>
                  <div className="flex">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t("moveEarlier", { title })}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t("moveLater", { title })}
                      disabled={index === slots.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`${tc("edit")}: ${title}`}
                      onClick={() =>
                        setEditing({ banner, input: { ...toInput(banner), size: slot.size } })
                      }
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`${tc("delete")}: ${title}`}
                      onClick={() => setDeleting(banner)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent
          title={editing?.banner ? t("editTitle") : t("add")}
          className="max-h-[92dvh] max-w-3xl overflow-y-auto"
        >
          {input && (
            <div className="space-y-5">
              <Select
                label={t("sizeLabel")}
                value={input.size}
                onChange={(event) => patch({ size: event.target.value as BannerSize })}
                options={SIZES.map((value) => ({ value, label: t(`size.${value}`) }))}
              />
              <ImageField
                label={t("image")}
                hint={t("imageHint", { pixels: BANNER_SIZES[input.size].pixels })}
                fileId={input.image_file_id}
                fallback={editing?.banner?.default_image}
                onChange={(image_file_id) => patch({ image_file_id })}
                className="max-h-56 max-w-full object-contain"
              />
              <ImageField
                label={t("mobileImage")}
                hint={t("mobileImageHint", { pixels: MOBILE_PIXELS })}
                fileId={input.mobile_image_file_id}
                // The bundled phone picture belongs to the bundled desktop one.
                fallback={input.image_file_id ? null : editing?.banner?.default_mobile_image}
                onChange={(mobile_image_file_id) => patch({ mobile_image_file_id })}
                className="aspect-[16/10] w-56"
              />
              <div>
                <LocalizedField
                  label={t("titleLabel")}
                  maxLength={160}
                  value={{ vi: input.title_vi, en: input.title_en }}
                  onChange={(value) => patch({ title_vi: value.vi ?? "", title_en: value.en })}
                />
                <p className="mt-1.5 text-xs text-slate-500">{t("titleHint")}</p>
              </div>
              <Input
                label={tc("link")}
                placeholder="/find-room"
                maxLength={500}
                value={input.href}
                onChange={(event) => patch({ href: event.target.value })}
              />
              <ScheduleFields
                startsAt={input.starts_at}
                endsAt={input.ends_at}
                onChange={patch}
              />
              <CheckboxField
                label={tc("active")}
                checked={input.is_active}
                onChange={(is_active) => patch({ is_active })}
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {tc("cancel")}
            </Button>
            <Button
              loading={save.isPending}
              disabled={
                uploading ||
                !input ||
                !hasImage ||
                input.title_vi.trim().length < 2 ||
                !input.href.trim()
              }
              onClick={() => save.mutate()}
            >
              {tc("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        variant="delete"
        title={t("deleteTitle")}
        description={t("deleteBody", { title: deleting?.title_vi ?? "" })}
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </section>
  );
}
