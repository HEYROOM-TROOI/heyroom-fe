"use client";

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
  Info,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Megaphone,
  MessagesSquare,
  ReceiptText,
  Route,
  Search,
  ShieldCheck,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { BLOG_TOPICS, topicHref } from "@/components/blog/blog-topics";
import { Link, usePathname } from "@/i18n/navigation";
import { useListingCities } from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";
import { ROLE_DASHBOARD_ROUTES } from "@/lib/types/user";
import { cn } from "@/lib/utils";
import { BudgetPig, DEFAULT_BUDGET } from "./BudgetPig";

type MobileSection = { title?: string; links: MegaLink[]; content?: React.ReactNode };
type MegaLink = {
  href: string;
  title: string;
  description?: string;
  Icon: LucideIcon;
  /** Shows how many listings this city has. */
  city?: string;
};

const outlinedButton =
  "flex h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-sm font-medium text-[#123b70] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
const solidButton =
  "flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#123b70] text-sm font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
const eyebrow = "text-xs font-semibold tracking-wider text-slate-500 uppercase";
const heading = "text-[17px] font-medium text-slate-600";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
/** Tinted side column whose background runs to the right edge of the screen. */
const tintedColumn =
  "relative isolate py-8 pl-10 before:absolute before:inset-y-0 before:-right-[100vw] before:left-0 before:-z-10 before:bg-[#eaf3fb]";

/** Cities the home search also offers first; `value` is what /find-room?city= matches. */
const POPULAR_CITIES = [
  ["Hồ Chí Minh", "cityHcm"],
  ["Hà Nội", "cityHanoi"],
  ["Đà Nẵng", "cityDaNang"],
  ["Cần Thơ", "cityCanTho"],
  ["Hải Phòng", "cityHaiPhong"],
  ["Đồng Nai", "cityDongNai"],
  ["Bình Dương", "cityBinhDuong"],
] as const;

function useMegaLinks() {
  const t = useTranslations("public.header.mega");
  const tSearch = useTranslations("public.homeSearch");
  const tBlog = useTranslations("public.blog");
  const user = useAuthStore((state) => state.user);
  const isOwner = user?.dashboardCapabilities?.includes("owner") ?? false;

  const kinds: MegaLink[] = [
    { href: "/find-room?kind=room", title: t("rooms.room"), Icon: DoorOpen },
    { href: "/find-room?kind=studio", title: t("rooms.studio"), Icon: Building2 },
    { href: "/find-room?kind=house", title: t("rooms.house"), Icon: Home },
    { href: "/find-room", title: t("rooms.allRooms"), Icon: Search },
  ];
  const cities: MegaLink[] = POPULAR_CITIES.map(([city, key]) => ({
    href: `/find-room?city=${encodeURIComponent(city)}`,
    title: tSearch(key),
    Icon: MapPin,
    city,
  }));
  const renterServices: MegaLink[] = (
    [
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
  const software: MegaLink[] = (
    [
      ["listings", Megaphone],
      ["properties", Building2],
      ["tenants", Users],
      ["leases", FileSignature],
      ["invoices", ReceiptText],
      ["utilities", Gauge],
      ["messaging", MessagesSquare],
      ["maintenance", Wrench],
      ["checkout", LogOut],
    ] as const
  ).map(([key, Icon]) => ({
    href: isOwner ? ROLE_DASHBOARD_ROUTES.owner : "/owner-application",
    title: t(`services.${key}.title`),
    description: t(`services.${key}.description`),
    Icon,
  }));
  const topics: MegaLink[] = BLOG_TOPICS.map(({ key, icon }) => ({
    href: topicHref(key),
    title: key ? tBlog(`category.${key}`) : tBlog("headerMenu.all"),
    Icon: key ? icon : Layers,
  }));
  const aboutLinks: MegaLink[] = (
    [
      ["about", "/about", Info],
      ["howItWorks", "/#dich-vu", Route],
      ["privacy", "/privacy-policy", ShieldCheck],
    ] as const
  ).map(([key, href, Icon]) => ({
    href,
    title: t(`about.${key}.title`),
    description: t(`about.${key}.description`),
    Icon,
  }));

  return { t, isOwner, kinds, cities, renterServices, software, topics, aboutLinks };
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

/** Drawn by task-evidence/MEGA-MENU-BADGES/2026-12-25/gen.py; widths at 24px high. */
const BADGE_WIDTHS = { most: { vi: 48, en: 48 }, new: { vi: 73, en: 95 } } as const;

/** Its own component so the numbers are only fetched once a menu with cities is open. */
function CityCount({ city }: { city: string }) {
  const t = useTranslations("public.header.mega.rooms");
  const locale = useLocale() === "en" ? "en" : "vi";
  const listings = useListingCities();
  if (!listings) return null;
  const badge = listings.badges.get(city);
  return (
    <>
      <span className="text-[13px] font-normal whitespace-nowrap text-slate-500 tabular-nums">
        {t("listingCount", { count: listings.counts.get(city) ?? 0 })}
      </span>
      {badge && (
        <Image
          src={`/landing/badges/${badge}-${locale}.webp`}
          alt={t(badge === "most" ? "badgeMost" : "badgeNew")}
          width={BADGE_WIDTHS[badge][locale]}
          height={24}
          unoptimized
          className="-ml-1 shrink-0"
        />
      )}
    </>
  );
}

function RowItem({ href, title, Icon, city }: MegaLink) {
  return (
    <PanelLink
      href={href}
      className={cn(
        "-mx-2 flex min-h-10 items-center gap-3 rounded-md px-2 text-[15px] font-medium text-slate-800 transition-colors hover:bg-slate-50 hover:text-[#123b70]",
        focusRing,
      )}
    >
      <Icon className="size-[18px] shrink-0 text-[#123b70]" aria-hidden="true" />
      {title}
      {city && <CityCount city={city} />}
    </PanelLink>
  );
}

function RowColumn({ title, links }: { title: string; links: MegaLink[] }) {
  return (
    <div>
      <p className={eyebrow}>{title}</p>
      <div className="mt-3 flex flex-col">
        {links.map((item) => (
          <RowItem key={item.href} {...item} />
        ))}
      </div>
    </div>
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
        "group inline-flex min-h-11 items-center gap-1 rounded-sm whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-4",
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
const ABOUT_PATHS = ["/about", "/contact", "/privacy-policy"];

export function PublicMegaMenu({
  tone,
  onOpenChange,
}: {
  tone: "light" | "dark";
  onOpenChange: (open: boolean) => void;
}) {
  const tHeader = useTranslations("public.header");
  const pathname = usePathname();
  // Kept here because the panel unmounts each time the menu closes.
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const { t, isOwner, kinds, cities, renterServices, software, topics, aboutLinks } =
    useMegaLinks();

  const plainLink = (href: string, label: string) => (
    <NavigationMenu.Item>
      <NavigationMenu.Link asChild active={pathname === href}>
        <Link
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "whitespace-nowrap transition aria-[current=page]:underline aria-[current=page]:underline-offset-8",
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
      <NavigationMenu.List className="flex items-center gap-5 xl:gap-9">
        <NavigationMenu.Item value="rooms">
          <Trigger
            label={tHeader("findRoom")}
            tone={tone}
            active={pathname === "/find-room" || pathname.startsWith("/find-room/")}
          />
          <NavigationMenu.Content className={container}>
            <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,3fr)_minmax(0,1.3fr)]">
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,1fr)] gap-6 py-8 pr-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-10 xl:pr-10">
                <RowColumn title={t("rooms.typesEyebrow")} links={kinds} />
                <RowColumn title={t("rooms.areasEyebrow")} links={cities} />
                <div>
                  <p className={eyebrow}>{t("rooms.budgetEyebrow")}</p>
                  <div className="mt-3">
                    <BudgetPig
                      vertical
                      value={budget}
                      onChange={setBudget}
                      renderLink={(href, children) => (
                        <PanelLink href={href} className={solidButton}>
                          {children}
                        </PanelLink>
                      )}
                    />
                  </div>
                </div>
              </div>
              <div className={tintedColumn}>
                <p className={heading}>{t("services.rentersTitle")}</p>
                <div className="mt-5 flex flex-col gap-5">
                  {renterServices.map((item) => (
                    <FeatureItem key={item.href} {...item} />
                  ))}
                </div>
                <PanelLink href="/find-room" className={cn(solidButton, "mt-7")}>
                  <Search className="size-[18px]" aria-hidden="true" />
                  {t("rooms.findCta")}
                </PanelLink>
              </div>
            </div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>

        <NavigationMenu.Item value="landlords">
          <Trigger label={tHeader("services")} tone={tone} active={false} />
          <NavigationMenu.Content className={container}>
            <div className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
              <div className="py-8 pr-10">
                <p className={heading}>{t("services.softwareTitle")}</p>
                <div className="mt-5 grid grid-cols-3 gap-x-8 gap-y-6">
                  {software.map((item) => (
                    <FeatureItem key={item.title} {...item} />
                  ))}
                </div>
              </div>
              <div className={tintedColumn}>
                <p className={heading}>
                  {isOwner ? t("services.ownerTitle") : t("services.startTitle")}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {isOwner ? t("services.ownerBody") : t("services.startBody")}
                </p>
                {isOwner ? (
                  <PanelLink
                    href={ROLE_DASHBOARD_ROUTES.owner}
                    className={cn(solidButton, "mt-6")}
                  >
                    <LayoutDashboard className="size-[18px]" aria-hidden="true" />
                    {t("services.openDashboard")}
                  </PanelLink>
                ) : (
                  <PanelLink href="/owner-application" className={cn(solidButton, "mt-6")}>
                    <KeyRound className="size-[18px]" aria-hidden="true" />
                    {t("services.becomeLandlord")}
                  </PanelLink>
                )}
                <PanelLink href="/pricing" className={cn(outlinedButton, "mt-3")}>
                  {t("services.viewPricing")}
                </PanelLink>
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
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] py-8">
              <div className="pr-10">
                <p className={eyebrow}>{t("blog.topicsEyebrow")}</p>
                <div className="mt-3 grid grid-cols-2 gap-x-8">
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

        <NavigationMenu.Item value="about">
          <Trigger
            label={tHeader("aboutMenu")}
            tone={tone}
            active={ABOUT_PATHS.includes(pathname)}
          />
          <NavigationMenu.Content className={container}>
            <div className="grid grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
              <div className="py-8 pr-10">
                <p className={heading}>{t("about.title")}</p>
                <div className="mt-5 grid grid-cols-3 gap-x-8 gap-y-6">
                  {aboutLinks.map((item) => (
                    <FeatureItem key={item.href} {...item} />
                  ))}
                </div>
              </div>
              <div className={tintedColumn}>
                <p className={heading}>{t("about.helpTitle")}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {t("about.helpBody")}
                </p>
                <PanelLink href="/contact" className={cn(solidButton, "mt-6")}>
                  {t("about.helpCta")}
                </PanelLink>
              </div>
            </div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>

      <div className="absolute inset-x-0 top-full z-[70] overflow-hidden">
        <NavigationMenu.Viewport className="data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 w-full border-t border-slate-100 bg-white text-left shadow-[0_12px_24px_-12px_rgba(15,23,42,0.25)] motion-reduce:animate-none" />
      </div>
    </NavigationMenu.Root>
  );
}

/** `part="about"` renders only the "About HeyRoom" group, so the header can place it after Pricing. */
export function PublicMegaMenuMobile({
  onNavigate,
  part = "main",
}: {
  onNavigate: () => void;
  part?: "main" | "about";
}) {
  const tHeader = useTranslations("public.header");
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const { t, isOwner, kinds, cities, renterServices, software, topics, aboutLinks } =
    useMegaLinks();

  const groups: { label: string; sections: MobileSection[] }[] = [
    {
      label: tHeader("findRoom"),
      sections: [
        { title: t("rooms.typesEyebrow"), links: kinds },
        { title: t("rooms.areasEyebrow"), links: cities },
        {
          title: t("rooms.budgetEyebrow"),
          links: [],
          content: (
            <BudgetPig
              value={budget}
              onChange={setBudget}
              renderLink={(href, children) => (
                <Link href={href} onClick={onNavigate} className={solidButton}>
                  {children}
                </Link>
              )}
            />
          ),
        },
        { title: t("services.rentersTitle"), links: renterServices },
      ],
    },
    {
      label: tHeader("services"),
      sections: [
        { title: t("services.softwareTitle"), links: software },
        {
          links: [
            isOwner
              ? {
                  href: ROLE_DASHBOARD_ROUTES.owner,
                  title: t("services.openDashboard"),
                  Icon: LayoutDashboard,
                }
              : {
                  href: "/owner-application",
                  title: t("services.becomeLandlord"),
                  Icon: KeyRound,
                },
          ],
        },
      ],
    },
    { label: tHeader("blog"), sections: [{ links: topics }] },
  ];
  const aboutGroup = {
    label: tHeader("aboutMenu"),
    sections: [
      {
        links: [
          ...aboutLinks,
          { href: "/contact", title: t("about.helpCta"), Icon: MessagesSquare },
        ],
      },
    ],
  };

  const renderGroup = ({ label, sections }: (typeof groups)[number]) => (
    <details key={label} className="group/mega">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123b70] [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown aria-hidden="true" className="size-4 group-open/mega:rotate-180" />
      </summary>
      <div className="ml-3 border-l border-[#e8e2d8] pl-2">
        {sections.map(({ title, links, content }: MobileSection, index) => (
          <div key={title ?? index}>
            {title && <p className={cn(eyebrow, "px-3 pt-3 pb-1")}>{title}</p>}
            {content && <div className="px-3 py-2">{content}</div>}
            {links.map(({ href, title: linkTitle, Icon, city }) => (
              <Link
                key={`${href}-${linkTitle}`}
                href={href}
                onClick={onNavigate}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-[#123b70] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123b70]"
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" /> {linkTitle}
                {city && <CityCount city={city} />}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </details>
  );

  return part === "about" ? renderGroup(aboutGroup) : groups.map(renderGroup);
}
