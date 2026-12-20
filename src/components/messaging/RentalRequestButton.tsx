"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { FileSignature } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ListingInquiryForm } from "@/components/public-site/ListingInquiryForm";
import { usePublicListing } from "@/lib/api/public-marketplace";
import { flattenMessages, useMessages } from "@/lib/api/messaging";

/**
 * "Gửi yêu cầu thuê" in an inquiry chat: opens the existing rental request form for the listing of the
 * latest listing card (DESIGN §5). The request flow itself is unchanged; its status comes back as a card.
 */
export function RentalRequestButton({ conversationId }: { conversationId: string }) {
  const t = useTranslations("messaging.conversation");
  const [open, setOpen] = useState(false);
  const messages = useMessages(conversationId);
  const slug = useMemo(() => {
    const items = flattenMessages(messages.data);
    for (let i = items.length - 1; i >= 0; i -= 1) {
      const card = items[i]!.card;
      if (card?.type === "LISTING" && typeof card.snapshot.listing_slug === "string")
        return card.snapshot.listing_slug;
    }
    return null;
  }, [messages.data]);
  const listing = usePublicListing(slug ?? "");
  const data = slug ? listing.data?.data : undefined;
  if (!slug) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={!data}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#123b70] px-3 text-xs font-semibold text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:opacity-50"
      >
        <FileSignature className="size-3.5" aria-hidden />
        {t("sendRentalRequest")}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("sendRentalRequest")}</DialogTitle>
          </DialogHeader>
          {data ? <ListingInquiryForm listing={data} /> : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
