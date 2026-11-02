"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Send, History, FileText, Bell } from "lucide-react";
import { useAuthStore } from "@/lib/stores";

/**
 * Task 45 §4.1/§4.3: manager quick links match each role's actual campaign
 * surface — Owner/Staff get the property composer, Admin gets the platform
 * console. Tenants only read their inbox, so no link renders for them.
 */
export function NotificationsQuickLinks() {
  const t = useTranslations("notifications");
  const primaryRole = useAuthStore((state) => state.user?.primaryRole);

  const managerLinks = [
    {
      href: "/notifications/create",
      icon: Send,
      title: t("quickLinks.create.title"),
      description: t("quickLinks.create.description"),
      color: "bg-blue-50 text-blue-600",
    },
    {
      href: "/notifications/history",
      icon: History,
      title: t("quickLinks.history.title"),
      description: t("quickLinks.history.description"),
      color: "bg-green-50 text-green-600",
    },
    {
      href: "/notifications/templates",
      icon: FileText,
      title: t("quickLinks.templates.title"),
      description: t("quickLinks.templates.description"),
      color: "bg-purple-50 text-purple-600",
    },
  ];

  const adminLinks = [
    {
      href: "/platform-notifications",
      icon: Bell,
      title: t("quickLinks.platform.title"),
      description: t("quickLinks.platform.description"),
      color: "bg-amber-50 text-amber-600",
    },
    managerLinks[2]!,
  ];

  const quickLinks = primaryRole === "admin" ? adminLinks : managerLinks;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {quickLinks.map(({ href, icon: Icon, title, description, color }) => (
        <Link
          key={href}
          href={href}
          className="flex gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">{title}</p>
            <p className="mt-0.5 text-sm text-gray-500">{description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
