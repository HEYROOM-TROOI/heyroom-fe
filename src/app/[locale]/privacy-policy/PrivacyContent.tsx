"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Shield, Clock, Mail, Phone, MapPin } from "lucide-react";
import { PrivacyHeader } from "./PrivacyHeader";
import { TableOfContents } from "./TableOfContents";
import { PrivacyCookieNotice } from "./PrivacyCookieNotice";
import { BackToTop } from "./BackToTop";

/** Section ids are anchor targets — kept stable; copy lives in the catalog. */
const sectionIds = [
  "du-lieu-thu-thap",
  "muc-dich-su-dung",
  "chia-se-du-lieu",
  "quyen-truy-cap-thiet-bi",
  "bao-mat-luu-tru",
  "quyen-nguoi-dung",
  "lien-he",
] as const;

export default function PrivacyContent() {
  const t = useTranslations("public.privacy");
  const sections = [
    { id: "du-lieu-thu-thap", title: t("sections.collect") },
    { id: "muc-dich-su-dung", title: t("sections.purpose") },
    { id: "chia-se-du-lieu", title: t("sections.sharing") },
    { id: "quyen-truy-cap-thiet-bi", title: t("sections.deviceAccess") },
    { id: "bao-mat-luu-tru", title: t("sections.security") },
    { id: "quyen-nguoi-dung", title: t("sections.userRights") },
    { id: "lien-he", title: t("sections.contact") },
  ];
  const collectItems = t.raw("body.collectItems") as string[];
  const purposeItems = t.raw("body.purposeItems") as string[];
  const sharingItems = t.raw("body.sharingItems") as string[];
  const rightsItems = t.raw("body.rightsItems") as string[];
  const [activeId, setActiveId] = useState<string>(sectionIds[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-700">
      <PrivacyHeader
        onMenuClick={() => setMobileMenuOpen((o) => !o)}
        isMenuOpen={mobileMenuOpen}
      />

      <main className="pt-16">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                <Shield className="mr-2 h-4 w-4" />
                {t("badge")}
              </div>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                {t("pageTitle")}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">{t("heroIntro")}</p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-slate-500">
                <Clock className="h-4 w-4" />
                {t("effectiveDate")}
              </p>
            </div>
          </div>
        </section>

        {/* Two column layout */}
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left sidebar TOC */}
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-24">
                <TableOfContents
                  sections={sections}
                  activeId={activeId}
                  isMobileOpen={tocOpen}
                  onToggle={() => setTocOpen((o) => !o)}
                  onSelect={() => setTocOpen(false)}
                />
              </div>
            </aside>

            {/* Main content */}
            <article className="lg:col-span-9">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
                <Section id="du-lieu-thu-thap" title={t("sections.collect")}>
                  <p>{t("body.collectIntro")}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    {collectItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </Section>

                <Section id="muc-dich-su-dung" title={t("sections.purpose")}>
                  <p>{t("body.purposeIntro")}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    {purposeItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </Section>

                <Section id="chia-se-du-lieu" title={t("sections.sharing")}>
                  <p>{t("body.sharingIntro")}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    {sharingItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="mt-4 rounded-xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
                    {t("body.noSellingNote")}
                  </p>
                </Section>

                <Section id="quyen-truy-cap-thiet-bi" title={t("sections.deviceAccess")}>
                  <p>{t("body.deviceAccess1")}</p>
                  <p className="mt-4">{t("body.deviceAccess2")}</p>
                </Section>

                <Section id="bao-mat-luu-tru" title={t("sections.security")}>
                  <p>{t("body.securityBody")}</p>
                </Section>

                <Section id="quyen-nguoi-dung" title={t("sections.userRights")}>
                  <p>{t("body.rightsIntro")}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    {rightsItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </Section>

                <Section id="lien-he" title={t("sections.contact")} last>
                  <p>{t("body.contactIntro")}</p>
                  <ul className="mt-4 space-y-3" role="list">
                    <li>
                      <a
                        href="mailto:[Email liên hệ]"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-800 hover:underline"
                      >
                        <Mail className="h-4 w-4" />
                        {t("body.emailLabel", { value: "info@heyroom.vn" })}
                      </a>
                    </li>
                    <li>
                      <a
                        href="tel:[Số điện thoại]"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-800 hover:underline"
                      >
                        <Phone className="h-4 w-4" />
                        {t("body.phoneLabel", { value: "0931610338" })}
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://maps.google.com/?q=[Địa chỉ]"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-800 hover:underline"
                      >
                        <MapPin className="h-4 w-4" />
                        {t("body.addressLabel", {
                          value: "17 Đường 7, phường Linh Xuân Thành phố Hồ Chí Minh",
                        })}
                      </a>
                    </li>
                    <li className="inline-flex items-center gap-2 text-slate-700">
                      <span className="h-4 w-4" />
                      {t("body.operatorLabel", { value: "Công ty TNHH BK Homes" })}
                    </li>
                  </ul>
                </Section>

                <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 px-8 py-6 text-center">
                  <p className="text-base text-slate-600">{t("body.consentNote")}</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </main>

      <PrivacyCookieNotice />
      <BackToTop />
    </div>
  );
}

interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  last?: boolean;
}

function Section({ id, title, children, last }: SectionProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 ${last ? "" : "mb-10 border-b border-slate-100 pb-10"}`}
    >
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}
