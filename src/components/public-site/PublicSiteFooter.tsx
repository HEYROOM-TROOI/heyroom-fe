"use client";

import Image from "next/image";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  TelegramLogoIcon,
  TiktokLogoIcon,
  XLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { SeoFooterSettingsPublicFooter } from "@/api/models/seoFooterSettingsPublicFooter";
import { Link } from "@/i18n/navigation";
import baseConfig from "@/lib/configs/base";
import { useSiteSettings } from "@/lib/site-settings/context";
import { pickLocalized, renderTemplate } from "@/lib/site-settings/render-template";

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

/** Everything here is edited at /homepage-content?tab=footer; a block with no content is not rendered. */
export function PublicSiteFooter() {
  const settings = useSiteSettings();
  return (
    <FooterView
      footer={settings?.value.public_footer}
      companyName={settings?.company_name ?? "HeyRoom"}
    />
  );
}

export function FooterView({
  footer,
  companyName,
}: {
  footer?: SeoFooterSettingsPublicFooter;
  companyName: string;
}) {
  const t = useTranslations("public.footer");
  const locale = useLocale();
  // A missing English text shows the Vietnamese one rather than a hole.
  const text = (value?: { vi?: string | null; en?: string | null } | null) =>
    pickLocalized(value, locale) ?? pickLocalized(value, "vi");

  const contact = footer?.contact;
  const contacts = [
    contact?.phone && {
      Icon: Phone,
      label: t("phone"),
      value: contact.phone,
      href: `tel:${contact.phone.replace(/[^\d+]/g, "")}`,
    },
    contact?.email && {
      Icon: Mail,
      label: t("email"),
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    text(contact?.address) && {
      Icon: MapPin,
      label: t("address"),
      value: text(contact?.address)!,
      href: null,
    },
    text(contact?.hours) && {
      Icon: Clock,
      label: t("hours"),
      value: text(contact?.hours)!,
      href: null,
    },
  ].filter((item) => !!item);

  const social = footer?.social;
  const networks = [
    { name: "Facebook", url: social?.facebook_url, Icon: FacebookLogoIcon },
    { name: "Instagram", url: social?.instagram_url, Icon: InstagramLogoIcon },
    { name: "TikTok", url: social?.tiktok_url, Icon: TiktokLogoIcon },
    { name: "YouTube", url: social?.youtube_url, Icon: YoutubeLogoIcon },
    { name: "X", url: social?.x_url, Icon: XLogoIcon },
    { name: "Telegram", url: social?.telegram_url, Icon: TelegramLogoIcon },
    { name: "Zalo", url: social?.zalo_url, Icon: null },
  ];
  // Before any link is set the icons only announce the channels; afterwards an empty one disappears.
  const linked = networks.filter((item) => item.url);
  const socials = footer?.show_social ? (linked.length ? linked : networks) : [];

  // `columns` is also absent when a build or page reaches a backend from before the footer CMS.
  const columns = footer?.columns
    ? footer.columns
        .map((column) => ({
          heading: text(column.heading),
          links: column.links
            .map((link) => ({ label: text(link.label), href: link.href }))
            .filter((link) => link.label),
        }))
        .filter((column) => column.links.length > 0)
    : [
        {
          heading: t("exploreTitle"),
          links: [
            { label: t("findRoom"), href: "/find-room" },
            { label: t("guides"), href: "/blog" },
            { label: t("pricing"), href: "/pricing" },
            { label: t("forLandlords"), href: "/owner-application" },
            { label: t("about"), href: "/about" },
            { label: t("contact"), href: "/contact" },
            { label: t("privacy"), href: "/privacy-policy" },
          ],
        },
      ];

  const groups = (["PAYMENT", "PARTNER"] as const)
    .map((group) => ({
      group,
      title: group === "PAYMENT" ? t("paymentsTitle") : t("partnersTitle"),
      items: (footer?.partners ?? []).filter((partner) => partner.group === group),
    }))
    .filter(({ items }) => items.length > 0);

  const legal = footer?.legal;
  const legalLine = [
    legal?.company_name,
    legal?.tax_code && t("taxCode", { code: legal.tax_code }),
    text(legal?.license),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <footer className="relative overflow-hidden bg-[#0b2545] text-white">
      <div aria-hidden="true" className="h-1 bg-[linear-gradient(90deg,#e88022,#f6a12d)]" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-10 py-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:py-16">
          <div>
            <Link href="/" aria-label={t("homeAria")} className={`inline-block ${focusRing}`}>
              <Image
                src="/branding/heyroom-logo-white.png"
                alt="HeyRoom"
                width={728}
                height={355}
                className="-mt-4 h-auto w-40"
              />
            </Link>
            <p className="mt-3 max-w-sm text-[15px] leading-7 text-white/80">
              {text(footer?.about) ?? t("tagline")}
            </p>
            {contacts.length > 0 && (
              <ul className="mt-6 space-y-3 text-[15px]">
                {contacts.map(({ Icon, label, value, href }) => (
                  <li key={label} className="flex items-start gap-3">
                    <Icon className="mt-0.5 size-[18px] shrink-0 text-[#f6a12d]" aria-hidden />
                    <span className="sr-only">{label}: </span>
                    {href ? (
                      <a href={href} className={`text-white hover:underline ${focusRing}`}>
                        {value}
                      </a>
                    ) : (
                      <span className="leading-6 text-white/90">{value}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {socials.length > 0 && (
              <ul className="mt-7 flex flex-wrap gap-2.5" aria-label={t("followUs")}>
                {socials.map(({ name, url, Icon }) => {
                  const icon = Icon ? (
                    <Icon size={21} weight="fill" aria-hidden />
                  ) : (
                    <span className="text-[13px] font-bold tracking-tight">{name}</span>
                  );
                  return (
                    <li key={name}>
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("socialAria", { name })}
                          className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#f6a12d] hover:text-[#1d0f02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          {icon}
                        </a>
                      ) : (
                        <span
                          role="img"
                          aria-label={t("socialSoon", { name })}
                          title={t("socialSoon", { name })}
                          className="grid size-11 place-items-center rounded-full bg-white/10 text-white"
                        >
                          {icon}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <nav
            aria-label={t("navAria")}
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]"
          >
            {columns.map((column, index) => (
              <div key={index}>
                {column.heading && (
                  <h2 className="text-[15px] font-semibold text-white">{column.heading}</h2>
                )}
                <ul className="mt-4 space-y-1">
                  {column.links.map((link, position) => (
                    <li key={position}>
                      <FooterLink href={link.href}>{link.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {groups.length > 0 && (
          <div className="flex flex-wrap gap-x-14 gap-y-6 border-t border-white/15 py-8">
            {groups.map(({ group, title, items }) => (
              <div key={group}>
                <h2 className="text-sm font-medium text-white/75">{title}</h2>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {items.map((partner, index) => (
                    <li key={`${partner.name}-${index}`}>
                      <PartnerChip
                        name={partner.name}
                        url={partner.url}
                        logoId={partner.logo_file_id}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-white/15 py-6 text-sm leading-6 text-white/75">
          {legalLine && <p>{legalLine}</p>}
          <p>
            {renderTemplate(text(footer?.copyright) ?? t("copyright"), {
              year: new Date().getFullYear(),
              site_name: "HeyRoom",
              company_name: companyName,
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  const className = `inline-block py-1.5 text-[15px] leading-6 text-white/80 transition-colors hover:text-[#f6a12d] ${focusRing}`;
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/** Official logos shipped with the site, for partners that have no uploaded one. */
const KNOWN_LOGOS: Record<string, string> = {
  vietqr: "/partners/vietqr.webp",
  sepay: "/partners/sepay.webp",
  trackasia: "/partners/trackasia.webp",
};
export const knownLogo = (name: string) =>
  KNOWN_LOGOS[name.toLowerCase().replace(/[^a-z]/g, "")] ?? null;

function PartnerChip({
  name,
  url,
  logoId,
}: {
  name: string;
  url: string | null;
  logoId: string | null;
}) {
  const logo = logoId
    ? `${baseConfig.backendDomain}/api/v1/public/site-media/${logoId}`
    : knownLogo(name);
  const chip = (
    <span className="relative flex h-13 min-w-24 items-center justify-center rounded-lg bg-white px-4 text-sm font-bold tracking-tight text-[#123b70]">
      {logo ? (
        // Logos come in any ratio; a fixed height with free width keeps them visually equal.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo}
          alt={name}
          loading="lazy"
          className="max-h-9 w-auto max-w-24 object-contain"
        />
      ) : (
        name
      )}
    </span>
  );
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {chip}
    </a>
  ) : (
    chip
  );
}
