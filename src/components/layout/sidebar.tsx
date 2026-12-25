"use client";

import { useId, useState } from "react";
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
  ClipboardCheck,
  CreditCard,
  AlarmClock,
  SlidersHorizontal,
  Home,
  DoorOpen,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  MessageCircle,
  Trash2,
  Gauge,
  Landmark,
  Crown,
  MessagesSquare,
  MessageSquareText,
  Flag,
  Clock,
  Archive,
  Globe,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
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
import { useSiteSettings } from "@/lib/site-settings/context";
import { pickLocalized } from "@/lib/site-settings/render-template";

const isSeparator = (item: NavItem): item is { type: "separator"; label: string } =>
  "type" in item && item.type === "separator";
const isGroup = (item: NavItem): item is NavGroup => "children" in item;

const ROLE_HIDDEN_PATHS: Record<UserRole, readonly string[]> = {
  admin: [],
  owner: [
    "/support-settings",
    "/conversation-reports",
    "/platform-finance",
    "/homepage-content",
    "/service-plans",
    "/ai-quotas",
    "/accounts",
    "/owner-applications",
    "/settings",
    "/audit-logs",
    "/beds",
  ],
  staff: [
    "/incident-types",
    "/technician-board",
    "/support-settings",
    "/conversation-reports",
    "/platform-finance",
    "/homepage-content",
    "/rentals",
    "/payment-accounts",
    "/subscription",
    "/service-plans",
    "/ai-quotas",
    "/accounts",
    "/owner-applications",
    "/property-inquiries",
    "/posts",
    "/properties/trash",
    "/property-listings",
    "/settings",
    "/audit-logs",
  ],
  tenant: [
    "/support-settings",
    "/conversation-reports",
    "/quick-replies",
    "/platform-finance",
    "/homepage-content",
    "/rentals",
    "/payment-accounts",
    "/subscription",
    "/service-plans",
    "/ai-quotas",
    "/bills/settings",
    "/tenants",
    "/residence-records",
    "/contract-types",
    "/buildings",
    "/properties",
    "/property-listings",
    "/rooms",
    "/beds",
    "/incident-types",
    "/technician-board",
    "/settings",
    "/audit-logs",
    "/accounts",
    "/owner-applications",
    "/property-inquiries",
    "/posts",
    "/payment-reminders",
    "/notifications/history",
    "/notifications/templates",
  ],
};

const canSeePath = (role: UserRole | undefined, href: string) => {
  if (!role) return false;
  const path = href.split("?")[0];
  return !ROLE_HIDDEN_PATHS[role].some(
    (hidden) => path === hidden || path.startsWith(`${hidden}/`),
  );
};

/** Builds the nav graph with localized labels for the active workspace role. */
function useNavItems() {
  const t = useTranslations("navigation.items");

  const items: NavItem[] = [
    { label: t("overview"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("messages"), href: "/messages", icon: MessagesSquare },
    { label: t("quickReplies"), href: "/quick-replies", icon: MessageSquareText },
    // Ordered like the rental journey: requests → tenants → contracts.
    {
      label: t("customersGroup"),
      icon: Users,
      activePrefixes: ["/rentals", "/tenants", "/room-checkout-requests"],
      children: [
        { label: t("rentalProcesses"), href: "/rentals", icon: MessageCircle },
        { label: t("tenants"), href: "/tenants", icon: Users },
        { label: t("roomCheckoutRequests"), href: "/room-checkout-requests", icon: DoorOpen },
      ],
    },
    {
      label: t("contractsGroup"),
      icon: ReceiptText,
      activePrefixes: ["/contracts", "/contract-types", "/residence-records"],
      children: [
        { label: t("contractVault"), href: "/contracts", icon: ReceiptText },
        { label: t("contractTemplates"), href: "/contract-types", icon: FileText },
        { label: t("residenceRecords"), href: "/residence-records", icon: ClipboardCheck },
      ],
    },
    {
      label: t("rentalAssets"),
      icon: Building2,
      activePrefixes: ["/properties", "/buildings", "/rooms", "/property-listings"],
      children: [
        { label: t("properties"), href: "/properties", icon: Home },
        { label: t("propertyListings"), href: "/property-listings", icon: Megaphone },
        { label: t("trash"), href: "/properties/trash", icon: Trash2 },
      ],
    },
    {
      label: t("billsSection"),
      icon: CreditCard,
      children: [
        { label: t("bills"), href: "/bills", icon: FileText },
        { label: t("payments"), href: "/payments", icon: CreditCard },
        { label: t("paymentAccounts"), href: "/payment-accounts", icon: Landmark },
        { label: t("billingSettings"), href: "/bills/settings", icon: SlidersHorizontal },
        { label: t("subscription"), href: "/subscription", icon: Crown },
        { label: t("paymentReminders"), href: "/payment-reminders", icon: AlarmClock },
        { label: t("meterReadings"), href: "/meter-readings", icon: Gauge },
      ],
    },
    {
      label: t("incidentsSection"),
      icon: AlertTriangle,
      children: [
        { label: t("incidents"), href: "/incidents", icon: AlertTriangle },
        { label: t("technicianBoard"), href: "/technician-board", icon: Wrench },
        { label: t("incidentTypes"), href: "/incident-types", icon: ListChecks },
      ],
    },
    { type: "separator", label: t("content") },
    { label: t("posts"), href: "/posts", icon: Megaphone },
    {
      label: t("notifications"),
      icon: Bell,
      children: [
        { label: t("sendNotification"), href: "/notifications", icon: Bell },
        {
          label: t("notificationHistory"),
          href: "/notifications/history",
          icon: ClipboardList,
        },
        {
          label: t("notificationTemplates"),
          href: "/notifications/templates",
          icon: FileText,
        },
      ],
    },
    { type: "separator", label: t("system") },
    { label: t("accounts"), href: "/accounts", icon: ShieldCheck },
    { label: t("ownerApplications"), href: "/owner-applications", icon: Building2 },
    { label: t("settings"), href: "/settings", icon: SlidersHorizontal },
    { label: t("auditLogs"), href: "/audit-logs", icon: ClipboardList },
  ];

  const adminItems: NavItem[] = [
    { label: t("platformOverview"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("messages"), href: "/messages", icon: MessagesSquare },
    { label: t("conversationReports"), href: "/conversation-reports", icon: Flag },
    { label: t("supportSettings"), href: "/support-settings", icon: Clock },
    { label: t("quickReplies"), href: "/quick-replies", icon: MessageSquareText },
    {
      label: t("ownerUsers"),
      icon: Users,
      children: [
        { label: t("ownerDirectory"), href: "/owners", icon: Building2 },
        { label: t("landlordListings"), href: "/property-listings", icon: Megaphone },
        { label: t("tenantDirectory"), href: "/tenants", icon: Users },
        { label: t("accounts"), href: "/accounts", icon: ShieldCheck },
        {
          label: t("ownerApplicationsAdmin"),
          href: "/owner-applications",
          icon: ClipboardCheck,
        },
        { label: t("servicePlans"), href: "/service-plans", icon: Crown },
        { label: t("aiQuotas"), href: "/ai-quotas", icon: Bot },
        { label: t("platformFinance"), href: "/platform-finance", icon: Landmark },
        { label: t("trash"), href: "/properties/trash", icon: Trash2 },
      ],
    },
    {
      label: t("leaseRecords"),
      icon: ReceiptText,
      children: [
        {
          label: t("internalResidenceRecords"),
          href: "/residence-records",
          icon: ClipboardCheck,
        },
        { label: t("contractVault"), href: "/contracts", icon: ReceiptText },
        { label: t("contractTemplates"), href: "/contract-types", icon: FileText },
        { label: t("roomCheckoutHistory"), href: "/room-checkout-requests", icon: DoorOpen },
      ],
    },
    {
      label: t("rentCollection"),
      icon: CreditCard,
      children: [
        { label: t("billsTenantOwner"), href: "/bills", icon: FileText },
        { label: t("paymentReports"), href: "/payments", icon: CreditCard },
        { label: t("paymentAccounts"), href: "/payment-accounts", icon: Landmark },
      ],
    },
    {
      label: t("platformOperations"),
      icon: Network,
      children: [
        {
          label: t("propertyInquiriesHistory"),
          href: "/property-inquiries",
          icon: MessageCircle,
        },
        { label: t("homepageContent"), href: "/homepage-content", icon: LayoutTemplate },
        { label: t("postsAdmin"), href: "/post-reviews", icon: Megaphone },
        { label: t("postManagement"), href: "/post-management", icon: Archive },
        { label: t("platformNotifications"), href: "/platform-notifications", icon: Bell },
        { label: t("serviceTickets"), href: "/incidents", icon: AlertTriangle },
        { label: t("incidentTypes"), href: "/incident-types", icon: ListChecks },
        { label: t("heyroomTechnicians"), href: "/technician-board", icon: Wrench },
        { label: t("systemSettings"), href: "/settings", icon: SlidersHorizontal },
        { label: t("seoFooterSettings"), href: "/settings?tab=seo", icon: Globe },
        { label: t("auditLogsAdmin"), href: "/audit-logs", icon: ClipboardList },
      ],
    },
  ];

  return { items: markUnavailable(items), adminItems: markUnavailable(adminItems) };
}

/** Tags nav leaves whose route has no backend API yet with its feature key. */
function markUnavailable(navItems: NavItem[]): NavItem[] {
  const markLeaf = (leaf: NavLeaf): NavLeaf => {
    const key = unavailableFeatureFor(leaf.href)?.key;
    return key ? { ...leaf, unavailable: key } : leaf;
  };
  return navItems.map((item) =>
    isGroup(item)
      ? { ...item, children: item.children.map(markLeaf) }
      : isSeparator(item)
        ? item
        : markLeaf(item),
  );
}

function UnavailableLeafButton({ item }: { item: NavLeaf }) {
  const t = useTranslations("navigation.unavailable");
  const reasonId = useId();
  const reason = item.unavailable ? t(`reasons.${item.unavailable}`) : "";
  return (
    <button
      type="button"
      aria-disabled="true"
      aria-describedby={reasonId}
      title={reason}
      className="flex h-9 w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 text-sm"
      style={{ color: "var(--sidebar-muted)" }}
    >
      {item.icon && <item.icon className="size-4 shrink-0" aria-hidden="true" />}
      <span className="flex-1 truncate text-left">{item.label}</span>
      <UnavailableBadge tone="dark" />
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </button>
  );
}

function UnavailableRailIcon({ label, icon: Icon }: { label: string; icon: NavLeaf["icon"] }) {
  const t = useTranslations("navigation.unavailable");
  const text = `${label} · ${t("label")}`;
  return (
    <button
      type="button"
      aria-disabled="true"
      title={text}
      aria-label={text}
      className="relative mx-auto flex size-10 cursor-not-allowed items-center justify-center rounded-lg"
      style={{ color: "var(--sidebar-muted)" }}
    >
      {Icon && <Icon className="size-4" aria-hidden="true" />}
      <span
        aria-hidden="true"
        className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500"
      />
    </button>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <p
      className="mt-5 mb-1 px-3 text-[11px] font-semibold tracking-wider uppercase"
      style={{ color: "var(--sidebar-muted)" }}
    >
      {label}
    </p>
  );
}

function LeafRow({ item, collapsed }: { item: NavLeaf; collapsed: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tSidebar = useTranslations("navigation.sidebar");

  if (item.unavailable) {
    if (collapsed) return <UnavailableRailIcon label={item.label} icon={item.icon} />;
    return <UnavailableLeafButton item={item} />;
  }

  // Leaves may carry a `?tab=` query (e.g. settings SEO tab): match path + tab.
  const [itemPath, itemQuery] = item.href.split("?");
  const currentTab = searchParams.get("tab");
  const itemTab = itemQuery ? new URLSearchParams(itemQuery).get("tab") : null;
  const isActive =
    (pathname === itemPath || pathname.startsWith(itemPath + "/")) &&
    (itemTab
      ? currentTab === itemTab
      : !(itemPath.endsWith("/settings") && currentTab === "seo"));

  if (collapsed) {
    return (
      <Link
        href={item.href}
        title={
          item.badge
            ? tSidebar("pendingBadgeTitle", { label: item.label, count: item.badge })
            : item.label
        }
        aria-label={
          item.badge
            ? tSidebar("pendingBadgeAria", { label: item.label, count: item.badge })
            : item.label
        }
        className="relative mx-auto flex size-10 items-center justify-center rounded-lg transition-colors"
        style={
          isActive
            ? { background: "var(--sidebar-active-bg)", color: "var(--sidebar-active-text)" }
            : { color: "var(--sidebar-text)" }
        }
        onMouseEnter={(e) => {
          if (!isActive)
            (e.currentTarget as HTMLElement).style.background = "var(--sidebar-hover)";
        }}
        onMouseLeave={(e) => {
          if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent";
        }}
      >
        {item.icon && <item.icon className="size-4 shrink-0" aria-hidden="true" />}
        {!!item.badge && (
          <span className="absolute -top-0.5 -right-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] leading-none font-bold text-white">
            {item.badge > 99 ? "99+" : item.badge}
          </span>
        )}
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors"
      style={
        isActive
          ? { background: "var(--sidebar-active-bg)", color: "var(--sidebar-active-text)" }
          : { color: "var(--sidebar-text)" }
      }
      onMouseEnter={(e) => {
        if (!isActive)
          (e.currentTarget as HTMLElement).style.background = "var(--sidebar-hover)";
      }}
      onMouseLeave={(e) => {
        if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent";
      }}
    >
      {item.icon && <item.icon className="size-4 shrink-0" aria-hidden="true" />}
      <span className="flex-1 truncate">{item.label}</span>
      {!!item.badge && (
        <span
          aria-hidden="true"
          className="flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] leading-none font-bold text-white"
        >
          {item.badge > 99 ? "99+" : item.badge}
        </span>
      )}
    </Link>
  );
}

function NavItemRow({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();

  if (isSeparator(item)) {
    if (collapsed)
      return (
        <div
          className="mx-2 my-3 h-px"
          style={{ background: "var(--sidebar-border)" }}
          aria-hidden="true"
        />
      );
    return <SectionHeader label={item.label} />;
  }

  if (isGroup(item)) {
    if (collapsed) {
      const firstAvailable = item.children.find((child) => !child.unavailable);
      if (!firstAvailable) {
        return <UnavailableRailIcon label={item.label} icon={item.icon} />;
      }
      const isGroupActive =
        item.children.some(
          (child) =>
            !child.unavailable &&
            (pathname === child.href || pathname.startsWith(child.href + "/")),
        ) ||
        Boolean(
          item.activePrefixes?.some(
            (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
          ),
        );
      return (
        <Link
          href={firstAvailable.href}
          title={item.label}
          aria-label={item.label}
          className="mx-auto flex size-10 items-center justify-center rounded-lg transition-colors"
          style={
            isGroupActive
              ? {
                  background: "var(--sidebar-active-bg)",
                  color: "var(--sidebar-active-text)",
                }
              : { color: "var(--sidebar-text)" }
          }
          onMouseEnter={(e) => {
            if (!isGroupActive)
              (e.currentTarget as HTMLElement).style.background = "var(--sidebar-hover)";
          }}
          onMouseLeave={(e) => {
            if (!isGroupActive)
              (e.currentTarget as HTMLElement).style.background = "transparent";
          }}
        >
          {item.icon && <item.icon className="size-4 shrink-0" aria-hidden="true" />}
        </Link>
      );
    }

    return (
      <li>
        <SectionHeader label={item.label} />
        <ul className="flex flex-col gap-0.5">
          {item.children.map((child) => (
            <li key={child.href}>
              <LeafRow item={child} collapsed={false} />
            </li>
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li>
      <LeafRow item={item} collapsed={collapsed} />
    </li>
  );
}

export function Sidebar({
  mobileOpen,
  onMobileClose,
}: {
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const pathname = usePathname();
  // Mobile uses a full-width drawer; desktop can collapse to the icon rail.
  const [collapsed, setCollapsed] = useState(false);
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;
  const t = useTranslations("navigation");
  const tHeader = useTranslations("navigation.header");
  const locale = useLocale();
  const siteSettings = useSiteSettings();
  const sidebarSubtitle = siteSettings?.value
    ? pickLocalized(siteSettings.value.dashboard_footer.sidebar_subtitle, locale)
    : null;
  const { items, adminItems } = useNavItems();
  const canLoadPendingInquiries =
    role === "owner" && (user?.dashboardCapabilities?.includes(role) ?? false);
  const pendingInquiriesQuery = usePropertyInquiries("PENDING", canLoadPendingInquiries);
  const pendingInquiryCount = pendingInquiriesQuery.data?.data?.count ?? 0;
  // The sidebar's Messages is the tenant's own inbox, or what an owner/staff/admin handles.
  const unreadCounts = useUnreadCount(!!role).data;
  const unreadMessages =
    (role === "tenant" ? unreadCounts?.personal : unreadCounts?.business) ?? 0;
  const visibleNavItems = (role === "admin" ? adminItems : items)
    .map<NavItem | null>((item) => {
      if ("children" in item) {
        const children = item.children
          .filter((child) => canSeePath(role, child.href))
          .map((child) => ({
            ...child,
            ...(child.href === "/rentals" && pendingInquiryCount > 0
              ? { badge: pendingInquiryCount }
              : {}),
            // /notifications is the send page for managers but the inbox for tenants.
            label:
              role === "tenant" && child.href === "/notifications"
                ? t("items.notifications")
                : child.label,
            href: workspaceHref(role ?? "tenant", child.href),
          }));
        return children.length
          ? {
              ...item,
              children,
              activePrefixes: item.activePrefixes?.map((prefix) =>
                workspaceHref(role ?? "tenant", prefix),
              ),
            }
          : null;
      }
      if ("href" in item) {
        if (!canSeePath(role, item.href)) return null;
        return {
          ...item,
          ...(item.href === "/property-inquiries" && pendingInquiryCount > 0
            ? { badge: pendingInquiryCount }
            : {}),
          ...(item.href === "/messages" && unreadMessages > 0
            ? { badge: unreadMessages }
            : {}),
          href: workspaceHref(role ?? "tenant", item.href),
        };
      }
      return item;
    })
    .filter((item): item is NavItem => item !== null)
    // A separator section header only renders when a leaf row sits directly
    // under it — groups title themselves, so a separator followed only by a
    // group (or another separator/end) is an empty header.
    .filter(
      (item, index, arr) =>
        !isSeparator(item) ||
        (arr[index + 1] !== undefined &&
          !isSeparator(arr[index + 1]) &&
          !isGroup(arr[index + 1])),
    );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label={t("sidebar.collapseAria")}
          onClick={onMobileClose}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[60] flex h-full w-[290px] shrink-0 flex-col transition-all duration-300 lg:static lg:inset-auto lg:z-auto lg:translate-x-0",
          mobileOpen
            ? "pointer-events-auto visible translate-x-0"
            : "pointer-events-none invisible -translate-x-full lg:pointer-events-auto lg:visible lg:translate-x-0",
          collapsed ? "lg:w-20" : "lg:w-64",
        )}
        style={{
          background: "var(--sidebar-bg)",
          borderRight: "1px solid var(--sidebar-border)",
        }}
      >
        {/* Header: the HeyRoom logo always leads home; the panel button collapses/expands. */}
        <div
          className={cn(
            "flex shrink-0 items-center px-4",
            collapsed ? "h-auto flex-col gap-2 py-3 lg:px-2" : "h-16 gap-2",
          )}
          style={{ borderBottom: "1px solid var(--sidebar-border)" }}
        >
          <Link
            href="/"
            aria-label={t("sidebar.homeAria")}
            title={sidebarSubtitle ?? (role ? tHeader(`workspaceRoles.${role}`) : "HeyRoom")}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {collapsed ? (
              // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG mark
              <img
                src="/branding/heyroom-mark.svg"
                alt="HeyRoom"
                className="mx-auto size-10"
              />
            ) : (
              <span className="flex min-w-0 flex-col">
                {/* eslint-disable-next-line @next/next/no-img-element -- static brand asset, sized by CSS */}
                <img
                  src="/branding/heyroom-logo-on-dark.png"
                  alt="HeyRoom"
                  width={640}
                  height={223}
                  className="h-[30px] w-auto self-start"
                />
                {(sidebarSubtitle || role) && (
                  <span
                    className="mt-1 truncate text-[10px] leading-3"
                    style={{ color: "var(--sidebar-muted)" }}
                  >
                    {sidebarSubtitle ?? tHeader(`workspaceRoles.${role}`)}
                  </span>
                )}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) onMobileClose();
              else setCollapsed(!collapsed);
            }}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--sidebar-hover)]"
            style={{ color: "var(--sidebar-muted)" }}
            title={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}
            aria-label={collapsed ? t("sidebar.expandAria") : t("sidebar.collapseAria")}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Workspace card */}
        {!collapsed && (
          <div
            className="mx-3 mt-3 shrink-0 rounded-xl px-3.5 py-3"
            style={{ background: "rgba(255,255,255,.05)" }}
          >
            <p className="truncate text-sm font-semibold text-white">
              {user?.fullName || user?.email}
            </p>
            {role === "admin" ? (
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
                {t("sidebar.adminPill")}
              </span>
            ) : (
              role && (
                <p
                  className="mt-0.5 truncate text-xs"
                  style={{ color: "var(--sidebar-muted)" }}
                >
                  {tHeader(`workspaceRoles.${role}`)}
                </p>
              )
            )}
          </div>
        )}

        {/* Nav */}
        <nav
          className="flex-1 overflow-y-auto px-3 pt-1 pb-4"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) onMobileClose();
          }}
        >
          <ul className="flex flex-col gap-0.5">
            {visibleNavItems.map((item, idx) => (
              <NavItemRow key={idx} item={item} collapsed={collapsed} />
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
