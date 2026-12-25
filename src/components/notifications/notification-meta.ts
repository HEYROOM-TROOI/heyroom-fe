import {
  DoorOpen,
  FileSignature,
  Gauge,
  KeyRound,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { NotificationCategory } from "@/api/models";

/**
 * The eight notification groups (BE notificationCatalog, DESIGN 2026-12-20 §5.1): order of the filter rail,
 * icon, and tile colours from the theme (`--color-ntf-*`). Class names stay literal for Tailwind's scanner.
 */
export {
  NOTIFICATION_CATEGORIES,
  categoryOf,
  dayBucket,
  safeDeepLink,
  groupByDay,
  type DayBucket,
} from "./notification-helpers";

export const CATEGORY_META: Record<NotificationCategory, { icon: LucideIcon; tile: string }> =
  {
    rental: { icon: KeyRound, tile: "bg-ntf-rental-bg text-ntf-rental" },
    contract: { icon: FileSignature, tile: "bg-ntf-contract-bg text-ntf-contract" },
    billing: { icon: ReceiptText, tile: "bg-ntf-billing-bg text-ntf-billing" },
    meter: { icon: Gauge, tile: "bg-ntf-meter-bg text-ntf-meter" },
    checkout: { icon: DoorOpen, tile: "bg-ntf-checkout-bg text-ntf-checkout" },
    incident: { icon: Wrench, tile: "bg-ntf-incident-bg text-ntf-incident" },
    account: { icon: ShieldCheck, tile: "bg-ntf-account-bg text-ntf-account" },
    platform: { icon: Sparkles, tile: "bg-ntf-platform-bg text-ntf-platform" },
  };
