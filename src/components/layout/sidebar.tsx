"use client";

import { useId, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  AlertTriangle,
  Megaphone,
  Bell,
  ShieldCheck,
  ChevronDown,
  Wrench,
  ReceiptText,
  Settings,
  ClipboardList,
  ClipboardCheck,
  CreditCard,
  AlarmClock,
  SlidersHorizontal,
  Home,
  DoorOpen,
  Network,
  PanelLeftClose,
  MoreHorizontal,
  MessageCircle,
  Trash2,
  Gauge,
  LifeBuoy,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { NavItem, NavGroup, NavLeaf } from "./types";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { usePropertyInquiries } from "@/lib/api/public-marketplace";
import { unavailableFeatureFor } from "@/lib/navigation/unavailable-features";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";

const isSeparator = (item: NavItem): item is { type: "separator"; label: string } =>
  "type" in item && item.type === "separator";
const isGroup = (item: NavItem): item is NavGroup => "children" in item;

const ROLE_HIDDEN_PATHS: Record<UserRole, readonly string[]> = {
  admin: [],
  owner: [
    "/accounts",
    "/owner-applications",
    "/settings",
    "/audit-logs",
    "/beds",
    "/technician-board",
  ],
  staff: [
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
  return !ROLE_HIDDEN_PATHS[role].some((path) => href === path || href.startsWith(`${path}/`));
};

/** Builds the nav graph with localized labels for the active workspace role. */
function useNavItems() {
  const t = useTranslations("navigation.items");

  const items: NavItem[] = [
    { label: t("overview"), href: "/dashboard", icon: LayoutDashboard },
    {
      label: t("operations"),
      icon: Network,
      children: [
        { label: t("tenants"), href: "/tenants", icon: Users },
        { label: t("residenceRecords"), href: "/residence-records", icon: ClipboardCheck },
        { label: t("contracts"), href: "/contracts", icon: ReceiptText },
        { label: t("contractTypes"), href: "/contract-types", icon: FileText },
        { label: t("roomCheckoutRequests"), href: "/room-checkout-requests", icon: DoorOpen },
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
        { label: t("paymentReminders"), href: "/payment-reminders", icon: AlarmClock },
        { label: t("meterReadings"), href: "/meter-readings", icon: Gauge },
      ],
    },
    {
      label: t("incidentsSection"),
      icon: AlertTriangle,
      children: [
        { label: t("incidents"), href: "/incidents", icon: AlertTriangle },
        { label: t("incidentTypes"), href: "/incident-types", icon: AlertTriangle },
        { label: t("technicianBoard"), href: "/technician-board", icon: Wrench },
      ],
    },
    { type: "separator", label: t("content") },
    { label: t("propertyInquiries"), href: "/property-inquiries", icon: MessageCircle },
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
    {
      label: t("ownerUsers"),
      icon: Users,
      children: [
        { label: t("ownerDirectory"), href: "/owners", icon: Building2 },
        { label: t("tenantDirectory"), href: "/tenants", icon: Users },
        { label: t("accounts"), href: "/accounts", icon: ShieldCheck },
        {
          label: t("ownerApplicationsAdmin"),
          href: "/owner-applications",
          icon: ClipboardCheck,
        },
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
        { label: t("postsAdmin"), href: "/post-reviews", icon: Megaphone },
        { label: t("platformNotifications"), href: "/platform-notifications", icon: Bell },
        { label: t("incidentsShort"), href: "/incidents", icon: AlertTriangle },
        { label: t("incidentTypes"), href: "/incident-types", icon: AlertTriangle },
        { label: t("technicianBoard"), href: "/technician-board", icon: Wrench },
        { label: t("systemSettings"), href: "/settings", icon: SlidersHorizontal },
        { label: t("auditLogsAdmin"), href: "/audit-logs", icon: ClipboardList },
      ],
    },
    {
      label: t("ownerSupport"),
      icon: LifeBuoy,
      children: [
        { label: t("supportCases"), href: "/support-cases", icon: LifeBuoy },
        { label: t("supportChat"), href: "/support-chat", icon: MessageCircle },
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

function UnavailableLeafButton({ item, compact }: { item: NavLeaf; compact?: boolean }) {
  const t = useTranslations("navigation.unavailable");
  const reasonId = useId();
  const reason = item.unavailable ? t(`reasons.${item.unavailable}`) : "";
  return (
    <button
      type="button"
      aria-disabled="true"
      aria-describedby={reasonId}
      title={reason}
      className={cn(
        "flex w-full cursor-not-allowed items-center rounded-lg text-sm font-medium text-slate-400",
        compact ? "gap-2.5 px-3 py-2" : "gap-3 px-3 py-2.5",
      )}
    >
      {item.icon && <item.icon className={cn("shrink-0", compact ? "h-4 w-4" : "h-5 w-5")} />}
      <span className="flex-1 text-left">{item.label}</span>
      <UnavailableBadge />
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </button>
  );
}

function NavItemRow({
  item,
  depth = 0,
  collapsed,
  openSubmenu,
  onToggleSubmenu,
}: {
  item: NavItem;
  depth?: number;
  collapsed: boolean;
  openSubmenu: string | null;
  onToggleSubmenu: (key: string) => void;
}) {
  const pathname = usePathname();
  const tSidebar = useTranslations("navigation.sidebar");
  const tUnavailable = useTranslations("navigation.unavailable");
  const submenuKey = `${depth}-${item.label}`;

  if (isSeparator(item)) {
    if (collapsed)
      return (
        <div className="my-3 flex justify-center">
          <MoreHorizontal className="h-4 w-4" style={{ color: "#d0d5dd" }} />
        </div>
      );
    return (
      <div className="mt-5 mb-2 px-3">
        <p
          className="text-[11px] font-semibold tracking-wider uppercase"
          style={{ color: "#98a2b3" }}
        >
          {item.label}
        </p>
      </div>
    );
  }

  if (isGroup(item)) {
    const activeChildHref = item.children
      .filter(
        (child) =>
          !child.unavailable &&
          (pathname === child.href || pathname.startsWith(child.href + "/")),
      )
      .sort((left, right) => right.href.length - left.href.length)[0]?.href;
    const isGroupActive =
      Boolean(activeChildHref) ||
      Boolean(
        item.activePrefixes?.some(
          (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
        ),
      );
    const isOpen = openSubmenu === submenuKey;

    if (collapsed) {
      const firstAvailable = item.children.find((child) => !child.unavailable);
      if (!firstAvailable) {
        return (
          <button
            type="button"
            aria-disabled="true"
            title={`${item.label} · ${tUnavailable("ariaSuffix")}`}
            aria-label={`${item.label} · ${tUnavailable("ariaSuffix")}`}
            className="relative mx-auto flex cursor-not-allowed items-center justify-center rounded-lg p-2.5 text-slate-400"
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-red-600"
            />
          </button>
        );
      }
      return (
        <Link
          href={firstAvailable.href}
          title={item.label}
          className="mx-auto flex items-center justify-center rounded-lg p-2.5 transition-colors"
          style={
            isGroupActive
              ? { background: "var(--primary-light)", color: "var(--primary)" }
              : { color: "var(--navy-text)" }
          }
          onMouseEnter={(e) => {
            if (!isGroupActive) {
              (e.currentTarget as HTMLElement).style.background = "var(--surface-subtle)";
              (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isGroupActive) {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = "var(--navy-text)";
            }
          }}
        >
          <item.icon className="h-5 w-5 shrink-0" />
        </Link>
      );
    }

    return (
      <div>
        <button
          onClick={() => onToggleSubmenu(submenuKey)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
          style={
            isGroupActive
              ? { background: "var(--primary-light)", color: "var(--primary)" }
              : { color: "var(--text-secondary)" }
          }
          onMouseEnter={(e) => {
            if (!isGroupActive) {
              (e.currentTarget as HTMLElement).style.background = "var(--surface-subtle)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isGroupActive) {
              (e.currentTarget as HTMLElement).style.background = "transparent";
            }
          }}
        >
          <item.icon
            className="h-5 w-5 shrink-0"
            style={{ color: isGroupActive ? "var(--primary)" : "var(--text-muted)" }}
          />
          <span className="flex-1 text-left">{item.label}</span>
          <ChevronDown
            className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")}
            style={{ color: isGroupActive ? "var(--primary)" : "var(--text-muted)" }}
          />
        </button>
        {isOpen && (
          <div className="mt-1 ml-9 flex flex-col gap-1">
            {item.children.map((child) => {
              if (child.unavailable) {
                return <UnavailableLeafButton key={child.href} item={child} compact />;
              }
              const childActive = activeChildHref === child.href;
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                  style={
                    childActive
                      ? { background: "var(--primary-light)", color: "var(--primary)" }
                      : { color: "var(--text-secondary)" }
                  }
                  onMouseEnter={(e) => {
                    if (!childActive) {
                      (e.currentTarget as HTMLElement).style.background =
                        "var(--surface-subtle)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!childActive) {
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }
                  }}
                >
                  {child.icon && <child.icon className="h-4 w-4 shrink-0" />}
                  <span className="flex-1">{child.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (item.unavailable) {
    if (collapsed) {
      return (
        <button
          type="button"
          aria-disabled="true"
          title={`${item.label} · ${tUnavailable("ariaSuffix")}`}
          aria-label={`${item.label} · ${tUnavailable("ariaSuffix")}`}
          className="relative mx-auto flex cursor-not-allowed items-center justify-center rounded-lg p-2.5 text-slate-400"
        >
          {item.icon && <item.icon className="h-5 w-5 shrink-0" />}
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-red-600"
          />
        </button>
      );
    }
    return <UnavailableLeafButton item={item} />;
  }

  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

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
        className="relative mx-auto flex items-center justify-center rounded-lg p-2.5 transition-colors"
        style={
          isActive
            ? { background: "var(--primary-light)", color: "var(--primary)" }
            : { color: "var(--navy-text)" }
        }
        onMouseEnter={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.background = "var(--surface-subtle)";
            (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.background = "transparent";
            (e.currentTarget as HTMLElement).style.color = "var(--navy-text)";
          }
        }}
      >
        {item.icon && <item.icon className="h-5 w-5 shrink-0" />}
        {!!item.badge && (
          <span className="absolute -top-1 -right-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] leading-none font-bold text-white">
            {item.badge > 99 ? "99+" : item.badge}
          </span>
        )}
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
      style={
        isActive
          ? { background: "var(--primary-light)", color: "var(--primary)" }
          : { color: "var(--text-secondary)" }
      }
      onMouseEnter={(e) => {
        if (!isActive) {
          (e.currentTarget as HTMLElement).style.background = "var(--surface-subtle)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          (e.currentTarget as HTMLElement).style.background = "transparent";
        }
      }}
    >
      {item.icon && (
        <item.icon
          className="h-5 w-5 shrink-0"
          style={{ color: isActive ? "var(--primary)" : "var(--text-muted)" }}
        />
      )}
      <span className="flex-1">{item.label}</span>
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
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;
  const t = useTranslations("navigation");
  const { items, adminItems } = useNavItems();
  const workspaceInfo: Record<
    UserRole,
    { titleKey: string; descriptionKey: string; href?: string; actionKey?: string }
  > = {
    admin: {
      titleKey: "workspace.admin.title",
      descriptionKey: "workspace.admin.description",
      href: "/settings",
      actionKey: "workspace.admin.action",
    },
    owner: {
      titleKey: "workspace.owner.title",
      descriptionKey: "workspace.owner.description",
      href: "/properties",
      actionKey: "workspace.owner.action",
    },
    staff: {
      titleKey: "workspace.staff.title",
      descriptionKey: "workspace.staff.description",
      href: "/rooms",
      actionKey: "workspace.staff.action",
    },
    tenant: {
      titleKey: "workspace.tenant.title",
      descriptionKey: "workspace.tenant.description",
      href: "/dashboard",
      actionKey: "workspace.tenant.action",
    },
  };
  const activeWorkspace = role ? workspaceInfo[role] : null;
  const canLoadPendingInquiries =
    role === "owner" && (user?.dashboardCapabilities?.includes(role) ?? false);
  const pendingInquiriesQuery = usePropertyInquiries("PENDING", canLoadPendingInquiries);
  const pendingInquiryCount = pendingInquiriesQuery.data?.data?.count ?? 0;
  const visibleNavItems = (role === "admin" ? adminItems : items)
    .map<NavItem | null>((item) => {
      if ("children" in item) {
        const children = item.children
          .filter((child) => canSeePath(role, child.href))
          .map((child) => ({ ...child, href: workspaceHref(role ?? "tenant", child.href) }));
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
          href: workspaceHref(role ?? "tenant", item.href),
        };
      }
      return item;
    })
    .filter((item): item is NavItem => item !== null);

  const handleToggleSubmenu = (key: string) => {
    setOpenSubmenu((prev) => (prev === key ? null : key));
  };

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
          collapsed ? "lg:w-[90px]" : "lg:w-[290px]",
        )}
        style={{
          background: "var(--navy)",
          borderRight: "1px solid var(--navy-border)",
        }}
      >
        {/* Header */}
        <div className="flex h-16 shrink-0 items-center px-5">
          {collapsed ? (
            <button
              onClick={() => setCollapsed(false)}
              className="flex w-full items-center justify-center transition-colors"
              style={{ color: "var(--text-secondary)" }}
              title={t("sidebar.expand")}
              aria-label={t("sidebar.expandAria")}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.color = "var(--primary)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.color = "var(--text-secondary)")
              }
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: "var(--gradient-brand)" }}
              >
                <Building2 className="h-5 w-5 text-white" />
              </div>
            </button>
          ) : (
            <div className="flex flex-1 items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: "var(--gradient-brand)",
                  boxShadow: "0 2px 8px rgba(70,95,255,0.3)",
                }}
              >
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <span
                className="flex-1 truncate text-lg font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                HeyRoom
              </span>
              <button
                onClick={() => {
                  if (window.innerWidth < 1024) onMobileClose();
                  else setCollapsed(true);
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors"
                style={{ color: "var(--text-muted)", borderColor: "var(--border)" }}
                title={t("sidebar.collapse")}
                aria-label={t("sidebar.collapseAria")}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--surface-subtle)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
                }}
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav
          className="flex-1 overflow-y-auto px-3 py-2"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) onMobileClose();
          }}
        >
          <div className="flex flex-col gap-1">
            {visibleNavItems.map((item, idx) => (
              <NavItemRow
                key={idx}
                item={item}
                collapsed={collapsed}
                openSubmenu={openSubmenu}
                onToggleSubmenu={handleToggleSubmenu}
              />
            ))}
          </div>
        </nav>

        {/* Workspace context */}
        {!collapsed && activeWorkspace && (
          <div className="mx-3 mb-4 rounded-2xl bg-[var(--surface-subtle)] px-4 py-5 text-center">
            <h3
              className="mb-1.5 text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {t(activeWorkspace.titleKey)}
            </h3>
            <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
              {t(activeWorkspace.descriptionKey)}
            </p>
            {activeWorkspace.href && activeWorkspace.actionKey && (
              <Link
                href={workspaceHref(role!, activeWorkspace.href)}
                className="flex items-center justify-center rounded-lg px-3 py-2.5 text-sm font-medium text-white transition-colors"
                style={{ background: "var(--primary)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--primary-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "var(--primary)";
                }}
              >
                {role === "admin" && <Settings className="mr-2 h-4 w-4" />}
                {t(activeWorkspace.actionKey)}
              </Link>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
