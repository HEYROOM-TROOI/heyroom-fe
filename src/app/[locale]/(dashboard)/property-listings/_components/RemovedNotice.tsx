"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { SupportDialog } from "@/components/messaging/SupportDialog";
import { messagesHref } from "@/components/messaging/messages-href";
import { useRouter } from "@/i18n/navigation";
import type { ManagedPropertyListing } from "@/lib/api/property-listings";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";

/** Why HeyRoom took the listing down; the landlord can ask for a review from here. */
export function RemovedNotice({ listing }: { listing: ManagedPropertyListing }) {
  const tm = useTranslations("moderation");
  const router = useRouter();
  const admin = useWorkspaceRole() === "admin";
  const [open, setOpen] = useState(false);
  if (!listing.removed_at) return null;
  return (
    <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
      <p>{tm("listing.removedReason", { reason: listing.removed_reason ?? "—" })}</p>
      {!admin && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-11 text-left font-semibold underline underline-offset-2"
        >
          {tm("listing.removedHelp")}
        </button>
      )}
      {/* Rendered here even inside the editor's form: its buttons do not submit the listing. */}
      <SupportDialog
        open={open}
        onOpenChange={setOpen}
        onOpened={(id) => router.push(messagesHref(id))}
      />
    </div>
  );
}
