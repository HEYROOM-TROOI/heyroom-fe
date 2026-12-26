"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useLegalProfile } from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";

const INTERVAL_MS = 5 * 60_000;
// Module scope: resets on a full page load (refresh shows it again) but not on
// client navigation, so moving between pages does not re-toast.
let lastShownAt = 0;

/** Nudges signed-in accounts without a complete legal profile (on load, then every 5 minutes). */
export function LegalProfileReminder() {
  const t = useTranslations("account.legal.reminder");
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  // Platform admins never sign rental contracts: no reminder for them.
  const isAdmin = useAuthStore((state) => state.user?.roles?.includes("admin") ?? false);
  const legal = useLegalProfile(isHydrated && isAuthenticated && !isAdmin);
  const incomplete = legal.data?.data ? !legal.data.data.complete : false;
  // The profile page opens with the same message as a card; the legal page is the form itself.
  const alreadyShown = pathname === "/account" || pathname.startsWith("/account/legal");

  useEffect(() => {
    if (alreadyShown) toast.dismiss("legal-profile-reminder");
    if (!incomplete || alreadyShown) return;
    const show = () => {
      if (Date.now() - lastShownAt < INTERVAL_MS) return;
      lastShownAt = Date.now();
      toast.warning(t("title"), {
        id: "legal-profile-reminder",
        description: t("description"),
        duration: 12_000,
        action: {
          label: t("action"),
          onClick: () =>
            router.push(`/account/legal?returnTo=${encodeURIComponent(pathname)}`),
        },
      });
    };
    show();
    const timer = window.setInterval(show, 30_000);
    return () => window.clearInterval(timer);
  }, [incomplete, alreadyShown, pathname, router, t]);

  return null;
}
