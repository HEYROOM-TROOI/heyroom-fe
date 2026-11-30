import { isAppLocale } from "@/i18n/routing";
import { WORKSPACE_ROLES } from "@/lib/auth/workspace-routes";

/**
 * Routes whose backend API does not exist yet. The sidebar renders these as
 * disabled rows and the dashboard layout swaps the page for an explanatory
 * placeholder instead of mounting a screen that calls missing endpoints.
 */
export const UNAVAILABLE_FEATURES = [
  { path: "/incidents", key: "incidents" },
  { path: "/incident-types", key: "incidentTypes" },
  { path: "/technician-board", key: "technicianBoard" },
  { path: "/payment-reminders", key: "paymentReminders" },
  { path: "/room-checkout-requests", key: "roomCheckout" },
  { path: "/issues", key: "issues" },
  { path: "/meter-readings", key: "meterReadings" },
  { path: "/support-cases", key: "ownerSupport" },
  { path: "/support-chat", key: "supportChat" },
  { path: "/apartments", key: "apartments" },
] as const;

export type UnavailableFeatureKey = (typeof UNAVAILABLE_FEATURES)[number]["key"];

export function unavailableFeatureFor(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  if (isAppLocale(segments[0])) segments.shift();
  if ((WORKSPACE_ROLES as readonly string[]).includes(segments[0])) segments.shift();
  const path = `/${segments.join("/")}`;
  return (
    UNAVAILABLE_FEATURES.find(
      (feature) => path === feature.path || path.startsWith(`${feature.path}/`),
    ) ?? null
  );
}
