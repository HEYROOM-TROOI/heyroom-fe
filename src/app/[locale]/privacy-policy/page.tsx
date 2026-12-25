import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowRight, Check, Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import siteUrl from "@/lib/configs/site-url";
import { pickLocalized } from "@/lib/site-settings/render-template";
import { getPublicSiteSettings, indexingAllowed } from "@/lib/site-settings/server";
import { TableOfContents } from "./TableOfContents";

const SEO_IMAGE = `${siteUrl}/ThumnailSeo.png`;

/** Anchor targets (the cookie notice links to #cookie): keep them stable. */
const SECTIONS = [
  { id: "du-lieu-thu-thap", key: "collect" },
  { id: "chia-se-du-lieu", key: "sharing" },
  { id: "cookie", key: "cookies" },
  { id: "quyen-truy-cap-thiet-bi", key: "device" },
  { id: "bao-mat-luu-tru", key: "retention" },
  { id: "quyen-nguoi-dung", key: "rights" },
  { id: "lien-he", key: "contact" },
] as const;

const RIGHTS_LINKS = [
  { key: "profile", href: "/account" },
  { key: "legal", href: "/account/legal" },
  { key: "delete", href: "/delete-account" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("public.privacy");
  const indexable = indexingAllowed(await getPublicSiteSettings());
  const title = t("metaTitle");
  const description = t("metaDescription");
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/privacy-policy`,
      languages: Object.fromEntries(
        routing.locales.map((lang) => [lang, `/${lang}/privacy-policy`]),
      ),
    },
    robots: { index: indexable, follow: indexable },
    openGraph: {
      title,
      description,
      type: "article",
      url: `${siteUrl}/${locale}/privacy-policy`,
      images: [{ url: SEO_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [SEO_IMAGE] },
  };
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-28 border-t border-[#e8e2d8] py-10 first:border-t-0 first:pt-0 lg:py-12"
    >
      <h2
        id={`${id}-heading`}
        className="text-2xl font-semibold tracking-[-0.025em] text-[#152b43] sm:text-[1.75rem]"
      >
        {title}
      </h2>
      <div className="mt-4 space-y-5 text-base leading-7 text-slate-700">{children}</div>
    </section>
  );
}

/** A table on wide screens; on phones each row becomes a small labelled block. */
function PolicyTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white">
      <table className="block w-full text-left text-sm leading-6 md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden bg-[#f5f1e9] text-[#152b43] md:table-header-group">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-5 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block divide-y divide-[#efeae1] md:table-row-group">
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="block px-5 py-4 md:table-row md:p-0">
              <th
                scope="row"
                className="block font-semibold text-[#152b43] md:table-cell md:w-[26%] md:px-5 md:py-4 md:align-top"
              >
                {name}
              </th>
              {cells.map((cell, index) => (
                <td
                  key={head[index + 1]}
                  className="mt-1.5 block md:table-cell md:px-5 md:py-4 md:align-top"
                >
                  <span className="text-slate-500 md:hidden">{head[index + 1]}: </span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function PrivacyPolicyPage() {
  const [t, locale, settings] = await Promise.all([
    getTranslations("public.privacy"),
    getLocale(),
    getPublicSiteSettings(),
  ]);
  const list = (key: string) => t.raw(key) as string[];
  const table = (key: string) => (
    <PolicyTable
      caption={t(`${key}.title`)}
      head={list(`${key}.head`)}
      rows={t.raw(`${key}.rows`) as string[][]}
    />
  );
  const sections = SECTIONS.map(({ id, key }) => ({ id, title: t(`${key}.title`) }));
  const [collect, sharing, cookies, device, retention, rights, contactSection] = sections;

  // Same contact details as the footer, edited at /homepage-content?tab=footer.
  const footer = settings?.value.public_footer;
  const address =
    pickLocalized(footer?.contact?.address, locale) ??
    pickLocalized(footer?.contact?.address, "vi");
  const email = footer?.contact?.email;
  const phone = footer?.contact?.phone;
  const company = footer?.legal?.company_name ?? t("contact.company");
  const contacts = [
    email && { Icon: Mail, value: email, href: `mailto:${email}` },
    phone && { Icon: Phone, value: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    address && { Icon: MapPin, value: address, href: null },
  ].filter((item) => !!item);

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <main>
        <section className="border-b border-[#e8e2d8] bg-[#f5f1e9]">
          <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 py-11 sm:px-8 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-10 lg:py-16">
            <div>
              <h1 className="text-4xl leading-[1.1] font-semibold tracking-[-0.04em] text-balance text-[#152b43] sm:text-5xl">
                {t("pageTitle")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
                {t("intro")}
              </p>
              <p className="mt-5 text-sm text-slate-600">{t("updated")}</p>
            </div>
            <div className="rounded-[1.75rem] bg-[#123b70] p-6 text-white sm:p-8">
              <h2 className="text-lg font-semibold">{t("summary.title")}</h2>
              <ul className="mt-4 space-y-3.5">
                {list("summary.items").map((item) => (
                  <li key={item} className="flex gap-3 text-[0.95rem] leading-6 text-white/95">
                    <Check
                      className="mt-0.5 size-5 shrink-0 text-[#f6a12d]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:px-10 lg:py-16">
          <div>
            <div className="lg:sticky lg:top-28">
              <TableOfContents label={t("toc")} sections={sections} />
            </div>
          </div>

          <article className="max-w-3xl min-w-0">
            <Section {...collect}>
              <p>{t("collect.intro")}</p>
              {table("collect")}
              <p>{t("collect.note")}</p>
            </Section>

            <Section {...sharing}>
              <p>{t("sharing.intro")}</p>
              {table("sharing")}
              <p>{t("sharing.note")}</p>
            </Section>

            <Section {...cookies}>
              <p>{t("cookies.intro")}</p>
              {table("cookies")}
              <p>{t("cookies.note")}</p>
            </Section>

            <Section {...device}>
              <p>{t("device.intro")}</p>
              {table("device")}
              <p>{t("device.note")}</p>
            </Section>

            <Section {...retention}>
              <p>{t("retention.intro")}</p>
              {table("retention")}
              <p>{t("retention.note")}</p>
            </Section>

            <Section {...rights}>
              <p>{t("rights.intro")}</p>
              <ul className="list-disc space-y-1.5 pl-5 marker:text-[#b85e15]">
                {list("rights.items").map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <ul className="divide-y divide-[#efeae1] overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white">
                {RIGHTS_LINKS.map(({ key, href }) => (
                  <li key={key}>
                    <Link
                      href={href}
                      className="group flex min-h-14 items-center justify-between gap-4 px-5 py-3 text-sm font-semibold text-[#123b70] transition-colors hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#123b70]"
                    >
                      {t(`rights.links.${key}`)}
                      <ArrowRight
                        className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <p>{t("rights.note")}</p>
            </Section>

            <Section {...contactSection}>
              <p>
                <span className="font-semibold text-[#152b43]">
                  {t("contact.operator", { name: company })}
                </span>
                <br />
                {t("contact.manager")}
              </p>
              <p>{t("contact.intro")}</p>
              {contacts.length > 0 ? (
                <ul className="space-y-3">
                  {contacts.map(({ Icon, value, href }) => (
                    <li key={value} className="flex items-start gap-3">
                      <Icon
                        className="mt-1 size-5 shrink-0 text-[#b85e15]"
                        aria-hidden="true"
                      />
                      {href ? (
                        <a
                          href={href}
                          className="font-semibold break-all text-[#123b70] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
                        >
                          {value}
                        </a>
                      ) : (
                        <span>{value}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <Link href="/contact" className="font-semibold text-[#123b70] underline">
                  {t("contact.page")}
                </Link>
              )}
              <p>{t("contact.changes")}</p>
            </Section>
          </article>
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
