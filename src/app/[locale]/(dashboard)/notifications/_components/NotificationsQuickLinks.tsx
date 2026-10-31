"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Send, History, FileText } from "lucide-react";

export function NotificationsQuickLinks() {
  const t = useTranslations("notifications");

  const quickLinks = [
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
