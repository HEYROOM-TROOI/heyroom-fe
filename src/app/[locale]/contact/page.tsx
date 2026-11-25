import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Building2, Mail, MessageCircle } from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("public.contact");
  return {
    title: t("title"),
    description: t("intro"),
    alternates: {
      canonical: `/${locale}/contact`,
      languages: Object.fromEntries(routing.locales.map((lang) => [lang, `/${lang}/contact`])),
    },
  };
}

export default async function ContactPage() {
  const t = await getTranslations("public.contact");
  const supportEmail = process.env.HEYROOM_SUPPORT_EMAIL?.trim();
  const channels = [
    {
      icon: MessageCircle,
      title: t("renterTitle"),
      description: t("renterBody"),
      href: "/find-room",
      label: t("renterLink"),
    },
    {
      icon: Building2,
      title: t("ownerTitle"),
      description: t("ownerBody"),
      href: "/owner-application",
      label: t("ownerLink"),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:px-8 lg:py-20">
        <h1 className="text-4xl font-semibold tracking-tight text-[#123b70] sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-base text-slate-600">{t("intro")}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {channels.map(({ icon: Icon, title, description, href, label }) => (
            <section
              key={href}
              className="flex flex-col rounded-xl border border-[#e8e2d8] bg-white p-6"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-lg bg-[#edf3fb] text-[#123b70]">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold">{title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
              <Link
                href={href}
                className="mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-md text-sm font-semibold text-[#123b70] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {label} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </section>
          ))}
        </div>

        {supportEmail && (
          <section className="mt-5 flex items-start gap-3 rounded-xl border border-[#e8e2d8] bg-white p-6">
            <Mail className="mt-1 size-5 shrink-0 text-[#123b70]" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-semibold">{t("supportTitle")}</h2>
              <a
                href={`mailto:${encodeURIComponent(supportEmail)}`}
                className="text-sm break-all text-[#123b70] underline"
              >
                {supportEmail}
              </a>
            </div>
          </section>
        )}
      </main>
      <PublicSiteFooter />
    </div>
  );
}
