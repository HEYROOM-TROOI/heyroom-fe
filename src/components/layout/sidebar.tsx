"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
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
  BedDouble,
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem, NavGroup } from "./types";
import { useAuthStore } from "@/lib/stores";
import type { UserRole } from "@/lib/types";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { usePropertyInquiries } from "@/lib/api/public-marketplace";

const navItems: NavItem[] = [
  { label: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "VẬN HÀNH",
    icon: Network,
    children: [
      { label: "Cư dân", href: "/tenants", icon: Users },
      { label: "Hồ sơ cư trú", href: "/residence-records", icon: ClipboardCheck },
      { label: "Hợp đồng", href: "/contracts", icon: ReceiptText },
      { label: "Loại hợp đồng", href: "/contract-types", icon: FileText },
      { label: "Yêu cầu trả phòng", href: "/room-checkout-requests", icon: DoorOpen },
    ],
  },
  {
    label: "Tài sản cho thuê",
    icon: Building2,
    activePrefixes: ["/properties", "/buildings", "/rooms", "/property-listings"],
    children: [
      { label: "Danh sách nơi cho thuê", href: "/properties", icon: Home },
      { label: "Quảng bá địa điểm", href: "/property-listings", icon: Megaphone },
      { label: "Mục đã xóa", href: "/properties/trash", icon: Trash2 },
    ],
  },
  {
    label: "Hóa đơn",
    icon: CreditCard,
    children: [
      { label: "Danh sách hóa đơn", href: "/bills", icon: FileText },
      { label: "Giao dịch thanh toán", href: "/payments", icon: CreditCard },
      { label: "Cài đặt nhắc nợ", href: "/payment-reminders", icon: AlarmClock },
    ],
  },
  {
    label: "Sự cố",
    icon: AlertTriangle,
    children: [
      { label: "Tất cả sự cố", href: "/incidents", icon: AlertTriangle },
      { label: "Loại sự cố", href: "/incident-types", icon: AlertTriangle },
      { label: "Bảng kỹ thuật viên", href: "/technician-board", icon: Wrench },
    ],
  },
  { type: "separator", label: "NỘI DUNG" },
  { label: "Yêu cầu xem / thuê", href: "/property-inquiries", icon: MessageCircle },
  { label: "Bảng tin cư dân", href: "/posts", icon: Megaphone },
  {
    label: "Thông báo",
    icon: Bell,
    children: [
      { label: "Gửi thông báo", href: "/notifications", icon: Bell },
      { label: "Lịch sử gửi", href: "/notifications/history", icon: ClipboardList },
      { label: "Mẫu thông báo", href: "/notifications/templates", icon: FileText },
    ],
  },
  { type: "separator", label: "HỆ THỐNG" },
  { label: "Tài khoản nội bộ", href: "/accounts", icon: ShieldCheck },
  { label: "Yêu cầu chủ trọ", href: "/owner-applications", icon: Building2 },
  { label: "Cấu hình", href: "/settings", icon: SlidersHorizontal },
  { label: "Nhật ký hệ thống", href: "/audit-logs", icon: ClipboardList },
];

const adminNavItems: NavItem[] = [
  { label: "Tổng quan nền tảng", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "CHỦ TRỌ & NGƯỜI DÙNG",
    icon: Users,
    children: [
      { label: "Danh bạ chủ trọ", href: "/owners", icon: Building2 },
      { label: "Cư dân / người thuê", href: "/tenants", icon: Users },
      { label: "Tài khoản nội bộ", href: "/accounts", icon: ShieldCheck },
      { label: "Yêu cầu cấp quyền Owner", href: "/owner-applications", icon: ClipboardCheck },
      { label: "Mục đã xóa", href: "/properties/trash", icon: Trash2 },
    ],
  },
  {
    label: "HỒ SƠ THUÊ",
    icon: ReceiptText,
    children: [
      { label: "Hồ sơ cư trú nội bộ", href: "/residence-records", icon: ClipboardCheck },
      { label: "Kho hợp đồng", href: "/contracts", icon: ReceiptText },
      { label: "Mẫu & loại hợp đồng", href: "/contract-types", icon: FileText },
      { label: "Lịch sử trả phòng", href: "/room-checkout-requests", icon: DoorOpen },
    ],
  },
  {
    label: "THU TIỀN THUÊ",
    icon: CreditCard,
    children: [
      { label: "Hóa đơn thuê Tenant → Owner", href: "/bills", icon: FileText },
      { label: "Báo thanh toán tiền thuê", href: "/payments", icon: CreditCard },
    ],
  },
  {
    label: "VẬN HÀNH NỀN TẢNG",
    icon: Network,
    children: [
      {
        label: "Yêu cầu xem / thuê · lịch sử",
        href: "/property-inquiries",
        icon: MessageCircle,
      },
      { label: "Bài đăng / bảng tin", href: "/posts", icon: Megaphone },
      { label: "Thông báo nền tảng", href: "/notifications", icon: Bell },
      { label: "Sự cố", href: "/incidents", icon: AlertTriangle },
      { label: "Loại sự cố", href: "/incident-types", icon: AlertTriangle },
      { label: "Bảng kỹ thuật viên", href: "/technician-board", icon: Wrench },
      { label: "Cấu hình hệ thống", href: "/settings", icon: SlidersHorizontal },
      { label: "Nhật ký kiểm toán", href: "/audit-logs", icon: ClipboardList },
    ],
  },
];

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
      .filter((child) => pathname === child.href || pathname.startsWith(child.href + "/"))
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
      return (
        <Link
          href={item.children[0].href}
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

  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

  if (collapsed) {
    return (
      <Link
        href={item.href}
        title={item.badge ? `${item.label}: ${item.badge} yêu cầu chờ xử lý` : item.label}
        aria-label={item.badge ? `${item.label}, ${item.badge} yêu cầu chờ xử lý` : item.label}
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

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role;
  const workspaceInfo: Record<
    UserRole,
    { title: string; description: string; href?: string; action?: string }
  > = {
    admin: {
      title: "Quản trị HeyRoom",
      description: "Vận hành nền tảng HeyRoom",
      href: "/settings",
      action: "Cài đặt hệ thống",
    },
    owner: {
      title: "Không gian chủ trọ",
      description: "Quản lý tài sản trong phạm vi của bạn",
      href: "/properties",
      action: "Quản lý tài sản",
    },
    staff: {
      title: "Không gian nhân viên",
      description: "Công việc theo phạm vi được giao",
      href: "/incidents",
      action: "Xem công việc",
    },
    tenant: { title: "Không gian người thuê", description: "Theo dõi thông tin thuê của bạn" },
  };
  const activeWorkspace = role ? workspaceInfo[role] : null;
  const canLoadPendingInquiries =
    role === "owner" && (user?.dashboardCapabilities?.includes(role) ?? false);
  const pendingInquiriesQuery = usePropertyInquiries("PENDING", canLoadPendingInquiries);
  const pendingInquiryCount = pendingInquiriesQuery.data?.data?.count ?? 0;
  const visibleNavItems = (role === "admin" ? adminNavItems : navItems)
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
    <aside
      className="flex h-full shrink-0 flex-col transition-all duration-300"
      style={{
        width: collapsed ? "90px" : "290px",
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
            title="Mở rộng"
            aria-label="Mở rộng sidebar"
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
              <BedDouble className="h-5 w-5 text-white" />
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
              <BedDouble className="h-5 w-5 text-white" />
            </div>
            <span
              className="flex-1 truncate text-lg font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              HeyRoom
            </span>
            <button
              onClick={() => setCollapsed(true)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors"
              style={{ color: "var(--text-muted)", borderColor: "var(--border)" }}
              title="Thu gọn"
              aria-label="Thu gọn sidebar"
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
      <nav className="flex-1 overflow-y-auto px-3 py-2">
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
            {activeWorkspace.title}
          </h3>
          <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
            {activeWorkspace.description}
          </p>
          {activeWorkspace.href && activeWorkspace.action && (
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
              {activeWorkspace.action}
            </Link>
          )}
        </div>
      )}
    </aside>
  );
}
