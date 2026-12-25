"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckboxField,
  ImageField,
  LocalizedField,
  useSiteSettingsPart,
  useUploading,
} from "./fields";

const PHOTOS = [
  { key: "hero_image_file_id", label: "photo1", fallback: "/landing/hero-hanoi-sunset.webp" },
  {
    key: "hero_image_2_file_id",
    label: "photo2",
    fallback: "/landing/hero-landmark.webp",
  },
] as const;
const MAX_STATS = 4;

export function HeroPanel() {
  const t = useTranslations("promotions.hero");
  const tc = useTranslations("promotions.common");
  const uploading = useUploading();
  const { draft, setDraft, dirty, save, saving, isError } = useSiteSettingsPart(
    (settings) => settings.home,
    (settings, home) => ({ ...settings, home }),
  );
  if (isError) return <p className="text-sm text-rose-700">{tc("loadError")}</p>;
  if (!draft) return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;

  const { stats } = draft;
  const setStat = (index: number, value: Partial<(typeof stats)[number]>) =>
    setDraft({
      ...draft,
      stats: stats.map((stat, position) =>
        position === index ? { ...stat, ...value } : stat,
      ),
    });

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border bg-white p-5">
        <p className="max-w-3xl text-sm text-slate-600">{t("hint")}</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          {PHOTOS.map(({ key, label, fallback }) => (
            <ImageField
              key={key}
              label={t(label)}
              hint={t("sizeHint")}
              fileId={draft[key]}
              fallback={fallback}
              onChange={(fileId) => setDraft({ ...draft, [key]: fileId })}
              className="aspect-[2/1] w-full"
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">{t("stats")}</h3>
        <p className="mt-0.5 text-sm text-slate-600">{t("statsHint")}</p>
        <div className="mt-4 space-y-4">
          <CheckboxField
            label={t("showStats")}
            checked={draft.show_stats}
            onChange={(show_stats) => setDraft({ ...draft, show_stats })}
          />
          {stats.map((stat, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="grid flex-1 gap-3 lg:grid-cols-[10rem_1fr]">
                <Input
                  label={t("statValue")}
                  maxLength={12}
                  value={stat.value}
                  onChange={(event) => setStat(index, { value: event.target.value })}
                />
                <LocalizedField
                  label={t("statLabel")}
                  maxLength={40}
                  value={stat.label}
                  onChange={(value) => setStat(index, { label: value })}
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-label={t("removeStat", { name: t("stat", { number: index + 1 }) })}
                onClick={() =>
                  setDraft({
                    ...draft,
                    stats: stats.filter((_, position) => position !== index),
                  })
                }
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          {stats.length < MAX_STATS && (
            <Button
              type="button"
              variant="outline"
              leftIcon={<Plus />}
              onClick={() =>
                setDraft({
                  ...draft,
                  stats: [...stats, { value: "", label: { vi: "", en: "" } }],
                })
              }
            >
              {t("addStat")}
            </Button>
          )}
        </div>
      </section>

      <div className="flex justify-end">
        <Button
          loading={saving}
          disabled={uploading || !dirty || stats.some((stat) => !stat.value.trim())}
          onClick={() => void save()}
        >
          {tc("save")}
        </Button>
      </div>
    </div>
  );
}
