"use client";

import { useEffect, useId, useRef, type ReactElement } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Tooltip } from "radix-ui";
import {
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  Users,
  Bot,
  Building2,
  FileText,
  AlertTriangle,
  Megaphone,
  Bell,
  ShieldCheck,
  Wrench,
  ReceiptText,
  ClipboardList,
  AlarmClock,
  SlidersHorizontal,
  Home,
  DoorOpen,
  Trash2,
  Gauge,
  Landmark,
  Crown,
  MessagesSquare,
  MessageSquareText,
  Flag,
  Clock,
  Globe,
  Headset,
  Ticket,
  UserPlus,
  UserRoundCheck,
  UserRound,
  Wallet,
  KeyRound,
  Inbox,
  FileSignature,
  IdCard,
  HandCoins,
  QrCode,
  Newspaper,
  FileCheck,
  Settings,
  PanelLeft,
  X,
  BedDouble,
  Send,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { NavItem, NavGroup, NavLeaf } from "./types";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { usePropertyInquiries } from "@/lib/api/public-marketplace";
import { useUnreadCount } from "@/lib/api/messaging";
import { unavailableFeatureFor } from "@/lib/navigation/unavailable-features";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";

const isGroup = (item: NavItem): item is NavGroup => "children" in item;

/** Staff share the landlord's menu without what only the landlord decides. */
const STAFF_HIDDEN_PATHS: readonly string[] = [
  "/properties/trash",
  "/property-listings",
  "/rentals",
  "/technician-board",
  "/posts",
  "/payment-accounts",
  "/incident-types",
  "/subscription",
];

const canSeePath = (role: UserRole, href: string) =>
  role !== "staff" || !STAFF_HIDDEN_PATHS.includes(href);

/** Builds the nav graph with localized labels for the active workspace role. */
function useNavItems() {
  const t = useTranslations("navigation.items");

  // Landlord menu, for someone who runs everything alone. The four everyday groups come first
  // and fit one screen: homes, tenants, the monthly money round, repairs. Each reads in the
  // order the work happens. What is set once and left alone sits at the bottom.
  const ownerItems: NavItem[] = [
    { label: t("overview"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("messages"), href: "/messages", icon: MessagesSquare },
    {
      label: t("ownerHomes"),
      icon: Building2,
      activePrefixes: ["/properties", "/buildings", "/rooms"],
      children: [
        { label: t("homes"), href: "/properties", icon: Home },
        { label: t("rooms"), href: "/rooms", icon: BedDouble },
        { label: t("propertyListings"), href: "/property-listings", icon: Megaphone },
        { label: t("trash"), href: "/properties/trash", icon: Trash2 },
      ],
    },
    {
      label: t("customersGroup"),
      icon: Users,
      children: [
        { label: t("rentalProcesses"), href: "/rentals", icon: Inbox },
        { label: t("tenantDirectory"), href: "/tenants", icon: UserRound },
        { label: t("contracts"), href: "/contracts", icon: FileSignature },
        { label: t("residenceRecords"), href: "/residence-records", icon: IdCard },
        { label: t("roomCheckoutRequests"), href: "/room-checkout-requests", icon: DoorOpen },
      ],
    },
    {
      label: t("ownerMoney"),
      icon: Wallet,
      children: [
        { label: t("meterReadings"), href: "/meter-readings", icon: Gauge },
        { label: t("rentBills"), href: "/bills", icon: ReceiptText },
        { label: t("paymentReminders"), href: "/payment-reminders", icon: AlarmClock },
        { label: t("payments"), href: "/payments", icon: HandCoins },
      ],
    },
    {
      label: t("incidentsSection"),
      icon: AlertTriangle,
      children: [
        { label: t("incidents"), href: "/incidents", icon: AlertTriangle },
        { label: t("technicianBoard"), href: "/technician-board", icon: Wrench },
      ],
    },
    {
      label: t("ownerNews"),
      icon: Bell,
      children: [
        { label: t("sendNotification"), href: "/notifications/create", icon: Send },
        { label: t("notificationHistory"), href: "/notifications/history", icon: Bell },
        { label: t("posts"), href: "/posts", icon: Newspaper },
      ],
    },
    {
      label: t("ownerSettings"),
      icon: Settings,
      children: [
        { label: t("billingSettings"), href: "/bills/settings", icon: SlidersHorizontal },
        { label: t("paymentAccounts"), href: "/payment-accounts", icon: Landmark },
        { label: t("contractTemplates"), href: "/contract-types", icon: FileText },
        { label: t("quickReplies"), href: "/quick-replies", icon: MessageSquareText },
        {
          label: t("notificationTemplates"),
          href: "/notifications/templates",
          icon: ClipboardList,
        },
        { label: t("incidentTypes"), href: "/incident-types", icon: ListChecks },
        { label: t("subscription"), href: "/subscription", icon: Crown },
      ],
    },
  ];

  // Tenant menu: what they pay each month, then everything about the room they live in.
  const tenantItems: NavItem[] = [
    { label: t("overview"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("messages"), href: "/messages", icon: MessagesSquare },
    { label: t("notifications"), href: "/notifications", icon: Bell },
    {
      label: t("tenantMoney"),
      icon: Wallet,
      children: [
        { label: t("meterReadings"), href: "/meter-readings", icon: Gauge },
        { label: t("tenantBills"), href: "/bills", icon: ReceiptText },
        { label: t("tenantPayments"), href: "/payments", icon: HandCoins },
      ],
    },
    {
      label: t("tenantRoom"),
      icon: KeyRound,
      children: [
        { label: t("contracts"), href: "/contracts", icon: FileSignature },
        { label: t("incidentsSection"), href: "/incidents", icon: AlertTriangle },
        { label: t("roomCheckoutRequests"), href: "/room-checkout-requests", icon: DoorOpen },
      ],
    },
  ];

  // Admin menu: one group per thing the admin looks after. Groups follow a landlord's path
  // (asks for help, signs up, pays HeyRoom, lists a home, rents it out, collects rent), then
  // the public site and the set-once pages. Inside a group: the queue first, records after.
  const adminItems: NavItem[] = [
    { label: t("platformOverview"), href: "/dashboard", icon: LayoutDashboard },
    {
      label: t("adminSupport"),
      icon: Headset,
      children: [
        { label: t("messages"), href: "/messages", icon: MessagesSquare },
        { label: t("serviceTickets"), href: "/incidents", icon: Ticket },
        { label: t("heyroomTechnicians"), href: "/technician-board", icon: Wrench },
        { label: t("conversationReports"), href: "/conversation-reports", icon: Flag },
        { label: t("quickReplies"), href: "/quick-replies", icon: MessageSquareText },
      ],
    },
    {
      label: t("adminUsers"),
      icon: Users,
      children: [
        { label: t("ownerApplicationsAdmin"), href: "/owner-applications", icon: UserPlus },
        { label: t("ownerDirectory"), href: "/owners", icon: UserRoundCheck },
        { label: t("tenantDirectory"), href: "/tenants", icon: UserRound },
        { label: t("accounts"), href: "/accounts", icon: ShieldCheck },
      ],
    },
    {
      label: t("adminRevenue"),
      icon: Wallet,
      children: [
        { label: t("servicePlans"), href: "/service-plans", icon: Crown },
        { label: t("platformFinance"), href: "/platform-finance", icon: Landmark },
      ],
    },
    {
      label: t("adminHomes"),
      icon: Building2,
      activePrefixes: ["/properties", "/buildings", "/rooms"],
      children: [
        { label: t("homes"), href: "/properties", icon: Home },
        { label: t("landlordListings"), href: "/property-listings", icon: Megaphone },
        { label: t("adminTrash"), href: "/properties/trash", icon: Trash2 },
      ],
    },
    {
      label: t("adminRenting"),
      icon: KeyRound,
      children: [
        { label: t("propertyInquiriesHistory"), href: "/property-inquiries", icon: Inbox },
        { label: t("contracts"), href: "/contracts", icon: FileSignature },
        { label: t("residenceRecords"), href: "/residence-records", icon: IdCard },
        { label: t("roomCheckoutRequests"), href: "/room-checkout-requests", icon: DoorOpen },
      ],
    },
    {
      label: t("adminRent"),
      icon: ReceiptText,
      children: [
        { label: t("rentBills"), href: "/bills", icon: ReceiptText },
        { label: t("paymentReports"), href: "/payments", icon: HandCoins },
        { label: t("adminPaymentAccounts"), href: "/payment-accounts", icon: QrCode },
      ],
    },
    {
      label: t("adminContent"),
      icon: Newspaper,
      children: [
        { label: t("homepageContent"), href: "/homepage-content", icon: LayoutTemplate },
        { label: t("postsAdmin"), href: "/post-reviews", icon: FileCheck },
        { label: t("postManagement"), href: "/post-management", icon: Newspaper },
        { label: t("platformNotifications"), href: "/platform-notifications", icon: Bell },
        { label: t("seoFooterSettings"), href: "/settings?tab=seo", icon: Globe },
      ],
    },
    {
      label: t("adminSystem"),
      icon: Settings,
      children: [
        { label: t("systemSettings"), href: "/settings", icon: SlidersHorizontal },
        { label: t("aiQuotas"), href: "/ai-quotas", icon: Bot },
        { label: t("supportSettings"), href: "/support-settings", icon: Clock },
        { label: t("contractTemplates"), href: "/contract-types", icon: FileText },
        { label: t("incidentTypes"), href: "/incident-types", icon: ListChecks },
        { label: t("auditLogs"), href: "/audit-logs", icon: ClipboardList },
      ],
    },
  ];

  return {
    admin: markUnavailable(adminItems),
    owner: markUnavailable(ownerItems),
    staff: markUnavailable(ownerItems),
    tenant: markUnavailable(tenantItems),
  } satisfies Record<UserRole, NavItem[]>;
}

/** Tags nav leaves whose route has no backend API yet with its feature key. */
function markUnavailable(navItems: NavItem[]): NavItem[] {
  const markLeaf = (leaf: NavLeaf): NavLeaf => {
    const key = unavailableFeatureFor(leaf.href)?.key;
    return key ? { ...leaf, unavailable: key } : leaf;
  };
  return navItems.map((item) =>
    isGroup(item) ? { ...item, children: item.children.map(markLeaf) } : markLeaf(item),
  );
}

/** Icons sit at the same x in both widths, so nothing jumps while the sidebar folds. */
const ROW =
  "flex w-full scroll-my-3 items-center gap-3 rounded-md px-[11px] text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60";
const ICON = "size-[18px] shrink-0";

const rowTone = (active: boolean) =>
  active
    ? "bg-[var(--sidebar-active-bg)] font-medium text-[var(--sidebar-active-text)]"
    : "text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white";

/**
 * The one nav link to highlight: the longest address that matches, so /bills/settings
 * lights up "billing settings" and not "bills" as well. A link may carry `?tab=`.
 */
function activeLeafHref(items: NavItem[], pathname: string, tab: string | null) {
  return items
    .flatMap((item) => (isGroup(item) ? item.children : [item]))
    .map((leaf) => leaf.href)
    .filter((href) => {
      const [path, query] = href.split("?");
      const linkTab = query ? new URLSearchParams(query).get("tab") : null;
      return (
        (pathname === path || pathname.startsWith(`${path}/`)) &&
        (linkTab === null || linkTab === tab)
      );
    })
    .sort((a, b) => b.length - a.length)[0];
}

function CountBadge({ count, className }: { count: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] leading-none font-bold text-white",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <p className="mt-5 mb-1.5 truncate px-[11px] text-[11px] font-semibold tracking-wider text-[var(--sidebar-muted)] uppercase">
      {label}
    </p>
  );
}

/** Names a rail icon on hover and keyboard focus. */
function RailTooltip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={14}
          className="z-[70] rounded-md bg-[var(--sidebar-bg)] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg select-none"
        >
          {label}
          <Tooltip.Arrow className="fill-[var(--sidebar-bg)]" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** A page with no backend yet: shown, but it leads nowhere. */
function UnavailableRow({ item, rail }: { item: NavLeaf; rail: boolean }) {
  const t = useTranslations("navigation.unavailable");
  const reasonId = useId();
  const reason = item.unavailable ? t(`reasons.${item.unavailable}`) : "";
  const row = (
    <button
      type="button"
      aria-disabled="true"
      aria-describedby={reasonId}
      aria-label={rail ? item.label : undefined}
      title={rail ? undefined : reason}
      className={cn(
        ROW,
        "relative cursor-not-allowed text-[var(--sidebar-muted)]",
        rail ? "h-10" : "h-9",
      )}
    >
      {item.icon && <item.icon className={ICON} aria-hidden="true" />}
      {rail ? (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500"
        />
      ) : (
        <>
          <span className="flex-1 truncate text-left">{item.label}</span>
          <UnavailableBadge tone="dark" />
        </>
      )}
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </button>
  );
  return rail ? <RailTooltip label={`${item.label} · ${t("label")}`}>{row}</RailTooltip> : row;
}

function LeafRow({ item, active, rail }: { item: NavLeaf; active: boolean; rail: boolean }) {
  const t = useTranslations("navigation.sidebar");
  if (item.unavailable) return <UnavailableRow item={item} rail={rail} />;

  const row = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={
        item.badge
          ? t("pendingBadgeAria", { label: item.label, count: item.badge })
          : rail
            ? item.label
            : undefined
      }
      className={cn(ROW, "relative", rail ? "h-10" : "h-9", rowTone(active))}
    >
      {item.icon && <item.icon className={ICON} aria-hidden="true" />}
      {!rail && <span className="flex-1 truncate">{item.label}</span>}
      {!!item.badge && (
        <CountBadge
          count={item.badge}
          className={
            rail ? "absolute top-0 right-0 ring-2 ring-[var(--sidebar-bg)]" : undefined
          }
        />
      )}
    </Link>
  );
  return rail ? <RailTooltip label={item.label}>{row}</RailTooltip> : row;
}

/** In the rail a group is one icon that opens a panel with all of its pages. */
function RailGroup({
  group,
  active,
  activeHref,
}: {
  group: NavGroup;
  active: boolean;
  activeHref: string | undefined;
}) {
  const t = useTranslations("navigation.sidebar");
  const count = group.children.reduce((sum, child) => sum + (child.badge ?? 0), 0);
  return (
    <DropdownMenu.Root modal={false}>
      <RailTooltip label={group.label}>
        <DropdownMenu.Trigger
          aria-label={
            count ? t("pendingBadgeAria", { label: group.label, count }) : group.label
          }
          className={cn(
            ROW,
            "relative h-10",
            rowTone(active),
            !active && "data-[state=open]:bg-white/10 data-[state=open]:text-white",
          )}
        >
          <group.icon className={ICON} aria-hidden="true" />
          {count > 0 && (
            <CountBadge
              count={count}
              className="absolute top-0 right-0 ring-2 ring-[var(--sidebar-bg)]"
            />
          )}
        </DropdownMenu.Trigger>
      </RailTooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="right"
          align="start"
          sideOffset={18}
          collisionPadding={12}
          className="z-[70] max-h-[var(--radix-dropdown-menu-content-available-height)] w-60 overflow-y-auto rounded-lg bg-[var(--sidebar-bg)] p-1.5 shadow-xl"
        >
          <DropdownMenu.Label className="px-[11px] pt-1.5 pb-2 text-sm font-semibold text-white">
            {group.label}
          </DropdownMenu.Label>
          {group.children.map((child) => {
            const Icon = child.icon;
            const isActive = child.href === activeHref;
            const content = (
              <>
                {Icon && <Icon className={ICON} aria-hidden="true" />}
                <span className="flex-1 truncate">{child.label}</span>
              </>
            );
            if (child.unavailable)
              return (
                <DropdownMenu.Item
                  key={child.href}
                  disabled
                  className={cn(ROW, "h-9 text-[var(--sidebar-muted)]")}
                >
                  {content}
                  <UnavailableBadge tone="dark" />
                </DropdownMenu.Item>
              );
            return (
              <DropdownMenu.Item key={child.href} asChild>
                <Link
                  href={child.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    ROW,
                    "h-9",
                    rowTone(isActive),
                    !isActive &&
                      "data-[highlighted]:bg-white/10 data-[highlighted]:text-white",
                  )}
                >
                  {content}
                  {!!child.badge && <CountBadge count={child.badge} />}
                </Link>
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function NavItemRow({
  item,
  rail,
  activeHref,
}: {
  item: NavItem;
  rail: boolean;
  activeHref: string | undefined;
}) {
  const pathname = usePathname();

  if (isGroup(item)) {
    if (rail) {
      const active =
        item.children.some((child) => child.href === activeHref) ||
        !!item.activePrefixes?.some(
          (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
        );
      return (
        <li>
          <RailGroup group={item} active={active} activeHref={activeHref} />
        </li>
      );
    }
    return (
      <li>
        <SectionHeader label={item.label} />
        <ul className="flex flex-col gap-0.5">
          {item.children.map((child) => (
            <li key={child.href}>
              <LeafRow item={child} active={child.href === activeHref} rail={false} />
            </li>
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li>
      <LeafRow item={item} active={item.href === activeHref} rail={rail} />
    </li>
  );
}

export function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // The phone drawer always shows the full menu; only desktop folds to the icon rail.
  const rail = collapsed && !mobileOpen;
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;
  const t = useTranslations("navigation");
  const navItems = useNavItems();
  const canLoadPendingInquiries =
    role === "owner" && (user?.dashboardCapabilities?.includes(role) ?? false);
  const pendingInquiriesQuery = usePropertyInquiries("PENDING", canLoadPendingInquiries);
  const pendingInquiryCount = pendingInquiriesQuery.data?.data?.count ?? 0;
  // The sidebar's Messages is the tenant's own inbox, or what an owner/staff/admin handles.
  const unreadCounts = useUnreadCount(!!role).data;
  const unreadMessages =
    (role === "tenant" ? unreadCounts?.personal : unreadCounts?.business) ?? 0;
  // What waits behind a link; 0 shows nothing.
  const badges: Record<string, number | undefined> = {
    "/messages": unreadMessages,
    "/rentals": pendingInquiryCount,
  };
  const toLeaf = (leaf: NavLeaf, forRole: UserRole): NavLeaf => ({
    ...leaf,
    badge: badges[leaf.href],
    href: workspaceHref(forRole, leaf.href),
  });
  const visibleNavItems = (role ? navItems[role] : []).flatMap<NavItem>((item) => {
    if (!role) return [];
    if (!isGroup(item)) return canSeePath(role, item.href) ? [toLeaf(item, role)] : [];
    const children = item.children.filter((child) => canSeePath(role, child.href));
    if (!children.length) return [];
    return [
      {
        ...item,
        children: children.map((child) => toLeaf(child, role)),
        activePrefixes: item.activePrefixes?.map((prefix) => workspaceHref(role, prefix)),
      },
    ];
  });

  const activeHref = activeLeafHref(visibleNavItems, pathname, searchParams.get("tab"));
  const toggleLabel = t(rail ? "sidebar.expand" : "sidebar.collapse");
  const navRef = useRef<HTMLElement>(null);

  // The menu is taller than the screen: keep the current page's link in view.
  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeHref, rail]);

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label={t("sidebar.collapse")}
          onClick={onMobileClose}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[60] flex h-full w-[290px] shrink-0 flex-col bg-[var(--sidebar-bg)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-all duration-300 motion-reduce:transition-none lg:relative lg:inset-auto lg:translate-x-0",
          mobileOpen
            ? "pointer-events-auto visible translate-x-0"
            : "pointer-events-none invisible -translate-x-full lg:pointer-events-auto lg:visible lg:translate-x-0",
          rail ? "lg:w-16" : "lg:w-64",
        )}
      >
        {/* Same height as the page header beside it. */}
        <div
          className={cn(
            "relative flex h-16 shrink-0 items-center overflow-hidden border-b border-[var(--sidebar-border)]",
            // The logo starts, and the small mark is centred, on the line of the menu icons.
            rail ? "pl-3" : "pl-[23px]",
          )}
        >
          <Link
            href="/"
            aria-label={t("sidebar.homeAria")}
            className="shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {rail ? (
              // eslint-disable-next-line @next/next/no-img-element -- small static brand asset
              <img
                src="/assistant/Rumi/rumi-head.webp"
                alt="HeyRoom"
                width={184}
                height={184}
                className="size-10 max-w-none"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- static brand asset, sized by CSS
              <img
                src="/branding/heyroom-logo-on-dark.png"
                alt="HeyRoom"
                width={640}
                height={223}
                className="h-10 w-auto max-w-none"
              />
            )}
          </Link>
          <button
            type="button"
            onClick={onMobileClose}
            aria-label={t("sidebar.collapse")}
            className="absolute right-3 flex size-9 items-center justify-center rounded-md text-[var(--sidebar-text)] transition-colors hover:bg-[var(--sidebar-hover)] lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <Tooltip.Provider delayDuration={150} skipDelayDuration={300}>
          {/* One button for both widths, so keyboard focus stays on it. Folded, it is a tab that
              sticks out of the sidebar beside the date; Header leaves room for it. */}
          <RailTooltip label={toggleLabel}>
            <button
              type="button"
              onClick={onToggle}
              aria-label={toggleLabel}
              aria-expanded={!rail}
              className={cn(
                "absolute top-3.5 hidden size-9 items-center justify-center transition-all duration-300 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-inset motion-reduce:transition-none lg:flex",
                rail
                  ? "-right-9 rounded-r-md bg-[var(--sidebar-bg)] text-[var(--sidebar-text)]"
                  : "right-3 rounded-md text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)]",
              )}
            >
              <PanelLeft className={ICON} aria-hidden="true" />
            </button>
          </RailTooltip>
          <nav
            ref={navRef}
            aria-label={t("bottomNav.ariaLabel")}
            className={cn(
              "flex-1 overflow-x-hidden overflow-y-auto pb-3 [&::-webkit-scrollbar-thumb]:bg-white/15 [&::-webkit-scrollbar-thumb:hover]:bg-white/25",
              // The 5px scrollbar gutter counts towards the right padding.
              rail
                ? "px-3 pt-3 [&::-webkit-scrollbar]:hidden"
                : "[scrollbar-gutter:stable] pt-3 pr-[7px] pl-3",
            )}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) onMobileClose();
            }}
          >
            <ul className={cn("flex flex-col", rail ? "gap-1" : "gap-0.5")}>
              {visibleNavItems.map((item, idx) => (
                <NavItemRow key={idx} item={item} rail={rail} activeHref={activeHref} />
              ))}
            </ul>
          </nav>
        </Tooltip.Provider>
      </aside>
    </>
  );
}
