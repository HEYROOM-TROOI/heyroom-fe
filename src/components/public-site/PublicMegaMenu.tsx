"use client";

import Image from "next/image";
import { NavigationMenu } from "radix-ui";
import {
  Building2,
  CalendarCheck,
  ChevronDown,
  ClipboardCheck,
  DoorOpen,
  FileSignature,
  FileText,
  Gauge,
  Heart,
  Home,
  KeyRound,
  Layers,
  Megaphone,
  ReceiptText,
  Search,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { BLOG_TOPICS, topicHref } from "@/components/blog/blog-topics";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type MegaLink = { href: string; title: string; description?: string; Icon: LucideIcon };

const outlinedButton =
  "flex h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-sm font-medium text-[#123b70] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
const eyebrow = "text-xs font-semibold tracking-wider text-slate-500 uppercase";
const heading = "text-[17px] font-medium text-slate-600";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

function useMegaLinks() {
  const t = useTranslations("public.header.mega");
  const tBlog = useTranslations("public.blog");

  const kinds: MegaLink[] = [
    { href: "/find-room?kind=room", title: t("rooms.room"), Icon: DoorOpen },
    { href: "/find-room?kind=studio", title: t("rooms.studio"), Icon: Building2 },
    { href: "/find-room?kind=house", title: t("rooms.house"), Icon: Home },
  ];
  const software: MegaLink[] = (
    [
      ["listings", Megaphone],
      ["properties", Building2],
      ["tenants", Users],
      ["leases", FileSignature],
      ["invoices", ReceiptText],
      ["utilities", Gauge],
      ["maintenance", Wrench],
    ] as const
  ).map(([key, Icon]) => ({
    href: "/owner-application",
    title: t(`services.${key}.title`),
    description: t(`services.${key}.description`),
    Icon,
  }));
  const renterServices: MegaLink[] = (
    [
      ["search", "/find-room", Search],
      ["favorites", "/account/favorites", Heart],
      ["requests", "/account/requests", CalendarCheck],
      ["contracts", "/account/contracts", FileText],
    ] as const
  ).map(([key, href, Icon]) => ({
    href,
    title: t(`services.${key}.title`),
    description: t(`services.${key}.description`),
    Icon,
  }));
  const topics: MegaLink[] = BLOG_TOPICS.map(({ key, icon }) => ({
    href: topicHref(key),
    title: key ? tBlog(`category.${key}`) : tBlog("headerMenu.all"),
    Icon: key ? icon : Layers,
  }));

  return { t, kinds, software, renterServices, topics };
}

function PanelLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <NavigationMenu.Link asChild>
      <Link href={href} className={className}>
        {children}
      </Link>
    </NavigationMenu.Link>
  );
}

function FeatureItem({ href, title, description, Icon }: MegaLink) {
  return (
    <PanelLink
      href={href}
      className={cn(
        "-m-2 flex gap-3 rounded-md p-2 transition-colors hover:bg-slate-900/[0.04]",
        focusRing,
      )}
    >
      <Icon className="mt-0.5 size-[18px] shrink-0 text-[#123b70]" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#123b70]">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">
          {description}
        </span>
      </span>
    </PanelLink>
  );
}

function RowItem({ href, title, Icon }: MegaLink) {
  return (
    <PanelLink
      href={href}
      className={cn(
        "-mx-2 flex min-h-11 items-center gap-3 rounded-md px-2 text-[15px] font-medium text-slate-800 transition-colors hover:bg-slate-50 hover:text-[#123b70]",
        focusRing,
      )}
    >
      <Icon className="size-[18px] shrink-0 text-[#123b70]" aria-hidden="true" />
      {title}
    </PanelLink>
  );
}

function Trigger({
  label,
  tone,
  active,
}: {
  label: string;
  tone: "light" | "dark";
  active: boolean;
}) {
  return (
    <NavigationMenu.Trigger
      className={cn(
        "group inline-flex min-h-11 items-center gap-1.5 rounded-sm transition focus-visible:outline-2 focus-visible:outline-offset-4",
        tone === "light"
          ? "text-white hover:text-white/80 focus-visible:outline-white"
          : "hover:text-[#b85e15] focus-visible:outline-[#123b70] data-[state=open]:text-[#123b70]",
        active && "underline underline-offset-8",
        active && tone === "dark" && "text-[#123b70]",
      )}
    >
      {label}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-4 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none",
          tone === "light" ? "text-white" : "text-slate-500",
        )}
      />
    </NavigationMenu.Trigger>
  );
}

const container = "mx-auto max-w-[1300px] px-5 sm:px-8 lg:pr-8 lg:pl-0";

export function PublicMegaMenu({
  tone,
  onOpenChange,
}: {
  tone: "light" | "dark";
  onOpenChange: (open: boolean) => void;
}) {
  const tHeader = useTranslations("public.header");
  const pathname = usePathname();
  const { t, kinds, software, renterServices, topics } = useMegaLinks();

  const plainLink = (href: string, label: string) => (
    <NavigationMenu.Item>
      <NavigationMenu.Link asChild active={pathname === href}>
        <Link
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "transition aria-[current=page]:underline aria-[current=page]:underline-offset-8",
            tone === "light"
              ? "rounded-sm hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              : "hover:text-[#b85e15] aria-[current=page]:text-[#123b70]",
          )}
        >
          {label}
        </Link>
      </NavigationMenu.Link>
    </NavigationMenu.Item>
  );

  return (
    <NavigationMenu.Root
      aria-label={tHeader("primaryNavAria")}
      onValueChange={(value) => onOpenChange(value !== "")}
      className={cn(
        "hidden text-base font-medium lg:block",
        tone === "light" ? "text-white" : "text-slate-700",
      )}
    >
      <NavigationMenu.List className="flex items-center gap-8">
        {plainLink("/", tHeader("home"))}

        <NavigationMenu.Item value="rooms">
          <Trigger
            label={tHeader("findRoom")}
            tone={tone}
            active={pathname === "/find-room" || pathname.startsWith("/find-room/")}
          />
          <NavigationMenu.Content className={container}>
            <div className="grid max-w-4xl grid-cols-2 py-8">
              <div className="pr-10">
                <p className={eyebrow}>{t("rooms.eyebrow")}</p>
                <div className="relative mt-4 h-32 overflow-hidden rounded-md border border-slate-200">
                  <Image
                    src="/landing/audience-seeker-v2.webp"
                    alt={t("rooms.imageAlt")}
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                </div>
                <PanelLink href="/find-room" className={cn(outlinedButton, "mt-5")}>
                  {t("rooms.findCta")}
                </PanelLink>
              </div>
              <div className="border-l border-slate-200 pl-10">
                <p className={eyebrow}>{t("rooms.typesEyebrow")}</p>
                <div className="mt-3 flex flex-col">
                  {kinds.map((item) => (
                    <RowItem key={item.href} {...item} />
                  ))}
                </div>
                <PanelLink href="/login" className={cn(outlinedButton, "mt-4")}>
                  {t("rooms.login")}
                </PanelLink>
              </div>
            </div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>

        <NavigationMenu.Item value="services">
          <Trigger label={tHeader("services")} tone={tone} active={false} />
          <NavigationMenu.Content className={container}>
            <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <div className="py-8 pr-10">
                <p className={heading}>{t("services.softwareTitle")}</p>
                <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5">
                  {software.map((item) => (
                    <FeatureItem key={item.title} {...item} />
                  ))}
                </div>
                <div className="mt-6 flex items-center gap-6 border-t border-slate-200 pt-6">
                  <PanelLink
                    href="/owner-application"
                    className={cn(outlinedButton, "w-auto px-5")}
                  >
                    <KeyRound className="size-[18px]" aria-hidden="true" />
                    {t("services.becomeLandlord")}
                  </PanelLink>
                  <PanelLink
                    href="/#dich-vu"
                    className={cn(
                      "rounded-sm text-sm font-semibold text-[#123b70] hover:underline",
                      focusRing,
                    )}
                  >
                    {t("services.howItWorks")}
                  </PanelLink>
                </div>
              </div>
              <div className="relative isolate py-8 pl-10 before:absolute before:inset-y-0 before:-right-[100vw] before:left-0 before:-z-10 before:bg-[#eaf3fb]">
                <p className={heading}>{t("services.rentersTitle")}</p>
                <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5">
                  {renterServices.map((item) => (
                    <FeatureItem key={item.href} {...item} />
                  ))}
                </div>
              </div>
            </div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>

        <NavigationMenu.Item value="blog">
          <Trigger
            label={tHeader("blog")}
            tone={tone}
            active={pathname === "/blog" || pathname.startsWith("/blog/")}
          />
          <NavigationMenu.Content className={container}>
            <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] py-8">
              <div className="pr-10">
                <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                  {topics.map((item) => (
                    <RowItem key={item.href} {...item} />
                  ))}
                </div>
                <PanelLink href="/blog" className={cn(outlinedButton, "mt-5")}>
                  {t("blog.viewAll")}
                </PanelLink>
              </div>
              <div className="flex items-center gap-8 border-l border-slate-200 pl-10">
                <div className="min-w-0 flex-1">
                  <p className={eyebrow}>{t("blog.promoEyebrow")}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                    {t("blog.promoText")}
                  </p>
                  <PanelLink
                    href={topicHref("RENTAL_SKILL")}
                    className={cn(
                      "mt-3 inline-block rounded-sm text-sm font-bold text-[#123b70] hover:underline",
                      focusRing,
                    )}
                  >
                    {t("blog.promoLink")}
                  </PanelLink>
                </div>
                <div
                  aria-hidden="true"
                  className="relative flex size-36 shrink-0 items-center justify-center rounded-full bg-[#e8f1fb]"
                >
                  <ClipboardCheck className="size-14 text-[#123b70]" strokeWidth={1.5} />
                  <span className="absolute top-7 right-6 size-3 rounded-full bg-[#f08a24]" />
                </div>
              </div>
            </div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>

        {plainLink("/pricing", tHeader("pricing"))}
        {plainLink("/about", tHeader("about"))}
        {plainLink("/contact", tHeader("contact"))}
      </NavigationMenu.List>

      <div className="absolute inset-x-0 top-full z-[70] overflow-hidden">
        <NavigationMenu.Viewport className="data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 w-full border-t border-slate-100 bg-white text-left shadow-[0_12px_24px_-12px_rgba(15,23,42,0.25)] motion-reduce:animate-none" />
      </div>
    </NavigationMenu.Root>
  );
}

export function PublicMegaMenuMobile({ onNavigate }: { onNavigate: () => void }) {
  const tHeader = useTranslations("public.header");
  const { t, kinds, software, renterServices, topics } = useMegaLinks();

  const groups: { label: string; sections: { title?: string; links: MegaLink[] }[] }[] = [
    {
      label: tHeader("findRoom"),
      sections: [
        { links: [{ href: "/find-room", title: t("rooms.findCta"), Icon: Search }, ...kinds] },
      ],
    },
    {
      label: tHeader("services"),
      sections: [
        { title: t("services.softwareTitle"), links: software },
        { title: t("services.rentersTitle"), links: renterServices },
      ],
    },
    { label: tHeader("blog"), sections: [{ links: topics }] },
  ];

  return groups.map(({ label, sections }) => (
    <details key={label} className="group/mega">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123b70] [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown aria-hidden="true" className="size-4 group-open/mega:rotate-180" />
      </summary>
      <div className="ml-3 border-l border-[#e8e2d8] pl-2">
        {sections.map(({ title, links }) => (
          <div key={title ?? label}>
            {title && <p className={cn(eyebrow, "px-3 pt-3 pb-1")}>{title}</p>}
            {links.map(({ href, title: linkTitle, Icon }) => (
              <Link
                key={linkTitle}
                href={href}
                onClick={onNavigate}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-[#123b70] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123b70]"
              >
                <Icon className="size-4" aria-hidden="true" /> {linkTitle}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </details>
  ));
}
