"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { SeoFooterSettingsPublicFooter } from "@/api/models/seoFooterSettingsPublicFooter";
import { FooterView, knownLogo } from "@/components/public-site/PublicSiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  CheckboxField,
  ImageField,
  LocalizedField,
  useSiteSettingsPart,
  useUploading,
} from "./fields";

type Footer = SeoFooterSettingsPublicFooter;
const MAX = { columns: 4, links: 10, partners: 24 };
const SOCIALS = [
  ["facebook_url", "Facebook", "https://facebook.com/..."],
  ["zalo_url", "Zalo", "https://zalo.me/..."],
  ["tiktok_url", "TikTok", "https://tiktok.com/@..."],
  ["instagram_url", "Instagram", "https://instagram.com/..."],
  ["youtube_url", "YouTube", "https://youtube.com/@..."],
  ["x_url", "X", "https://x.com/..."],
  ["telegram_url", "Telegram", "https://t.me/..."],
] as const;

const replaceAt = <T,>(list: T[], index: number, item: T) =>
  list.map((value, position) => (position === index ? item : value));
const removeAt = <T,>(list: T[], index: number) =>
  list.filter((_, position) => position !== index);
const swap = <T,>(list: T[], index: number, other: number) => {
  const next = [...list];
  [next[index], next[other]] = [next[other], next[index]];
  return next;
};

function Block({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-white p-5">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {hint && <p className="mt-0.5 text-sm text-slate-600">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function ItemTools({
  index,
  count,
  name,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  name: string;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  const t = useTranslations("promotions.footer");
  return (
    <div className="flex shrink-0 items-center">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-label={t("moveUp", { name })}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-label={t("moveDown", { name })}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
      >
        <ArrowDown className="size-4" />
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-label={t("remove", { name })}
        onClick={onRemove}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

export function FooterPanel() {
  const t = useTranslations("promotions.footer");
  const tc = useTranslations("promotions.common");
  const uploading = useUploading();
  const { draft, setDraft, dirty, save, saving, isError } = useSiteSettingsPart<Footer>(
    (settings) => settings.public_footer,
    (settings, public_footer) => ({ ...settings, public_footer }),
  );
  if (isError) return <p className="text-sm text-rose-700">{tc("loadError")}</p>;
  if (!draft) return <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />;

  const patch = (value: Partial<Footer>) => setDraft({ ...draft, ...value });
  const { columns, contact, legal, partners, social } = draft;
  const setColumn = (index: number, value: Partial<Footer["columns"][number]>) =>
    patch({ columns: replaceAt(columns, index, { ...columns[index], ...value }) });

  return (
    <div className="space-y-4">
      <div className="pointer-events-none overflow-hidden rounded-2xl" inert>
        <FooterView footer={draft} companyName="HeyRoom" />
      </div>
      <p className="text-sm text-slate-600">{t("previewHint")}</p>

      <Block title={t("brand")}>
        <LocalizedField
          label={t("about")}
          multiline
          maxLength={500}
          value={draft.about}
          onChange={(about) => patch({ about })}
        />
        <LocalizedField
          label={t("copyright")}
          maxLength={200}
          value={draft.copyright}
          onChange={(copyright) => patch({ copyright })}
        />
        <p className="text-xs text-slate-500">{t("copyrightHint")}</p>
      </Block>

      <Block title={t("contact")} hint={t("emptyHint")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t("phone")}
            type="tel"
            maxLength={30}
            value={contact.phone ?? ""}
            onChange={(event) => patch({ contact: { ...contact, phone: event.target.value } })}
          />
          <Input
            label="Email"
            type="email"
            maxLength={120}
            value={contact.email ?? ""}
            onChange={(event) => patch({ contact: { ...contact, email: event.target.value } })}
          />
        </div>
        <LocalizedField
          label={t("address")}
          maxLength={200}
          value={contact.address}
          onChange={(address) => patch({ contact: { ...contact, address } })}
        />
        <LocalizedField
          label={t("hours")}
          maxLength={100}
          value={contact.hours}
          onChange={(hours) => patch({ contact: { ...contact, hours } })}
        />
      </Block>

      <Block title={t("social")}>
        <CheckboxField
          label={t("showSocial")}
          checked={draft.show_social}
          onChange={(show_social) => patch({ show_social })}
        />
        <p className="text-xs text-slate-500">{t("socialHint")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {SOCIALS.map(([key, name, placeholder]) => (
            <Input
              key={key}
              label={name}
              type="url"
              placeholder={placeholder}
              maxLength={300}
              value={social[key] ?? ""}
              onChange={(event) => patch({ social: { ...social, [key]: event.target.value } })}
            />
          ))}
        </div>
      </Block>

      <Block title={t("columns")} hint={t("columnsHint")}>
        {columns.map((column, index) => {
          const name = column.heading.vi || t("column", { number: index + 1 });
          return (
            <div key={index} className="rounded-xl border bg-slate-50/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-800">{name}</p>
                <ItemTools
                  index={index}
                  count={columns.length}
                  name={name}
                  onMove={(to) => patch({ columns: swap(columns, index, to) })}
                  onRemove={() => patch({ columns: removeAt(columns, index) })}
                />
              </div>
              <div className="mt-3">
                <LocalizedField
                  label={t("heading")}
                  maxLength={60}
                  value={column.heading}
                  onChange={(heading) => setColumn(index, { heading })}
                />
              </div>
              <ul className="mt-4 space-y-3">
                {column.links.map((link, position) => {
                  const setLink = (value: Partial<typeof link>) =>
                    setColumn(index, {
                      links: replaceAt(column.links, position, { ...link, ...value }),
                    });
                  const linkName = link.label.vi || t("link", { number: position + 1 });
                  return (
                    <li key={position} className="flex items-end gap-2">
                      <div className="grid flex-1 gap-2 sm:grid-cols-3">
                        <Input
                          aria-label={`${linkName} (VI)`}
                          placeholder={t("linkVi")}
                          maxLength={60}
                          value={link.label.vi ?? ""}
                          onChange={(event) =>
                            setLink({ label: { ...link.label, vi: event.target.value } })
                          }
                        />
                        <Input
                          aria-label={`${linkName} (EN)`}
                          placeholder={t("linkEn")}
                          maxLength={60}
                          value={link.label.en ?? ""}
                          onChange={(event) =>
                            setLink({ label: { ...link.label, en: event.target.value } })
                          }
                        />
                        <Input
                          aria-label={`${linkName}: ${tc("link")}`}
                          placeholder="/find-room"
                          maxLength={500}
                          value={link.href}
                          onChange={(event) => setLink({ href: event.target.value })}
                        />
                      </div>
                      <ItemTools
                        index={position}
                        count={column.links.length}
                        name={linkName}
                        onMove={(to) =>
                          setColumn(index, { links: swap(column.links, position, to) })
                        }
                        onRemove={() =>
                          setColumn(index, { links: removeAt(column.links, position) })
                        }
                      />
                    </li>
                  );
                })}
              </ul>
              {column.links.length < MAX.links && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-3"
                  leftIcon={<Plus />}
                  onClick={() =>
                    setColumn(index, {
                      links: [...column.links, { label: { vi: "", en: "" }, href: "/" }],
                    })
                  }
                >
                  {t("addLink")}
                </Button>
              )}
            </div>
          );
        })}
        {columns.length < MAX.columns && (
          <Button
            type="button"
            variant="outline"
            leftIcon={<Plus />}
            onClick={() =>
              patch({ columns: [...columns, { heading: { vi: "", en: "" }, links: [] }] })
            }
          >
            {t("addColumn")}
          </Button>
        )}
      </Block>

      <Block title={t("partners")} hint={t("partnersHint")}>
        {partners.map((partner, index) => {
          const name = partner.name || t("partner", { number: index + 1 });
          const setPartner = (value: Partial<typeof partner>) =>
            patch({ partners: replaceAt(partners, index, { ...partner, ...value }) });
          return (
            <div key={index} className="rounded-xl border bg-slate-50/60 p-4">
              <div className="flex items-end gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-3">
                  <Input
                    label={t("partnerName")}
                    maxLength={60}
                    value={partner.name}
                    onChange={(event) => setPartner({ name: event.target.value })}
                  />
                  <Select
                    label={t("partnerGroup")}
                    value={partner.group}
                    onChange={(event) =>
                      setPartner({ group: event.target.value as typeof partner.group })
                    }
                    options={[
                      { value: "PAYMENT", label: t("group.PAYMENT") },
                      { value: "PARTNER", label: t("group.PARTNER") },
                    ]}
                  />
                  <Input
                    label={t("partnerUrl")}
                    type="url"
                    placeholder="https://..."
                    maxLength={300}
                    value={partner.url ?? ""}
                    onChange={(event) => setPartner({ url: event.target.value })}
                  />
                </div>
                <ItemTools
                  index={index}
                  count={partners.length}
                  name={name}
                  onMove={(to) => patch({ partners: swap(partners, index, to) })}
                  onRemove={() => patch({ partners: removeAt(partners, index) })}
                />
              </div>
              <div className="mt-3">
                <ImageField
                  label={t("partnerLogo")}
                  hint={t("partnerLogoHint")}
                  fileId={partner.logo_file_id}
                  fallback={knownLogo(partner.name)}
                  onChange={(logo_file_id) => setPartner({ logo_file_id })}
                  className="h-11 w-auto max-w-32 bg-white object-contain p-1.5"
                />
              </div>
            </div>
          );
        })}
        {partners.length < MAX.partners && (
          <Button
            type="button"
            variant="outline"
            leftIcon={<Plus />}
            onClick={() =>
              patch({
                partners: [
                  ...partners,
                  { name: "", group: "PARTNER", url: "", logo_file_id: null },
                ],
              })
            }
          >
            {t("addPartner")}
          </Button>
        )}
      </Block>

      <Block title={t("legal")} hint={t("legalHint")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t("companyName")}
            maxLength={160}
            value={legal.company_name ?? ""}
            onChange={(event) =>
              patch({ legal: { ...legal, company_name: event.target.value } })
            }
          />
          <Input
            label={t("taxCode")}
            maxLength={30}
            value={legal.tax_code ?? ""}
            onChange={(event) => patch({ legal: { ...legal, tax_code: event.target.value } })}
          />
        </div>
        <LocalizedField
          label={t("license")}
          maxLength={300}
          value={legal.license}
          onChange={(license) => patch({ legal: { ...legal, license } })}
        />
      </Block>

      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 rounded-2xl border bg-white/95 p-3 backdrop-blur">
        {dirty && <span className="text-sm text-slate-600">{tc("unsaved")}</span>}
        <Button variant="outline" disabled={!dirty || saving} onClick={() => setDraft(null)}>
          {tc("discard")}
        </Button>
        <Button loading={saving} disabled={uploading || !dirty} onClick={() => void save()}>
          {tc("save")}
        </Button>
      </div>
    </div>
  );
}
