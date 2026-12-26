"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BadgeCheck, Eye, Flag, MessagesSquare, Phone } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  getPublicListingContact,
  type PublicListingOwner,
} from "@/lib/api/public-marketplace";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { apiErrorOf, useStartInquiry } from "@/lib/api/messaging";
import { openOwnConversation } from "@/components/messaging/messaging-dock";
import { SupportDialog } from "@/components/messaging/SupportDialog";

type Contact = { phone: string | null; zalo: string | null };

/** zalo.me accepts the phone number as the chat id. */
const zaloUrl = (value: string) => `https://zalo.me/${value.replace(/\D/g, "")}`;

/**
 * Owner identity on the listing detail. Guests see a masked number; the full
 * number and the Zalo chat open only for signed-in visitors (anti-scraping).
 */
export function ListingOwnerCard({
  slug,
  listingId,
  owner,
}: {
  slug: string;
  /** property_listings.id — opens the HeyRoom chat with the owner (MESSAGING). */
  listingId?: string;
  owner: PublicListingOwner;
}) {
  const t = useTranslations("public.listingDetail.owner");
  const tm = useTranslations("messaging");
  const startInquiry = useStartInquiry();
  const [reporting, setReporting] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(false);

  const reveal = async (): Promise<Contact | null> => {
    if (!isAuthenticated) {
      router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return null;
    }
    if (contact) return contact;
    setLoading(true);
    try {
      const response = await getPublicListingContact(slug);
      const value = { phone: response.data?.phone ?? null, zalo: response.data?.zalo ?? null };
      setContact(value);
      return value;
    } catch (error) {
      toast.apiError(error, t("revealError"));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const goLogin = () => router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);

  const openChat = () => {
    if (!isAuthenticated) return goLogin();
    if (!listingId) return;
    startInquiry.mutate(listingId, {
      onSuccess: (res) =>
        openOwnConversation((href) => router.push(href), res.data?.conversation_id),
      onError: (error) => {
        const { code, details } = apiErrorOf(error);
        if (code === "ALREADY_TENANT") {
          const id =
            typeof details?.conversation_id === "string" ? details.conversation_id : undefined;
          openOwnConversation((href) => router.push(href), id);
        } else if (code === "TOO_MANY_REQUESTS") toast.error(tm("entry.inquiryLimit"));
        else toast.apiError(error, tm("entry.chatFailed"));
      },
    });
  };

  const openZalo = async () => {
    // Open the tab synchronously so pop-up blockers allow it, then point it at Zalo.
    const tab = isAuthenticated ? window.open("about:blank", "_blank") : null;
    const value = await reveal();
    if (value?.zalo && tab) tab.location.href = zaloUrl(value.zalo);
    else tab?.close();
  };

  return (
    <div className="rounded-2xl border border-[#e8e2d8] bg-[#fcfaf5] p-4">
      <div className="flex items-center gap-3">
        <Avatar name={owner.display_name} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{owner.display_name}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
            {owner.verified && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <BadgeCheck className="size-3.5" aria-hidden /> {t("verified")}
              </span>
            )}
            {owner.member_since ? (
              <span>{t("memberSince", { year: owner.member_since })}</span>
            ) : null}
          </p>
        </div>
      </div>

      {owner.phone_masked ? (
        <div className="mt-4 grid gap-2">
          {contact?.phone ? (
            <a
              href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#123b70] bg-white px-4 text-sm font-semibold text-[#123b70] hover:bg-[#edf3fb]"
            >
              <Phone className="size-4" aria-hidden /> {contact.phone}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => void reveal()}
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#123b70] bg-white px-4 text-sm font-semibold text-[#123b70] hover:bg-[#edf3fb] disabled:opacity-60"
            >
              <Phone className="size-4" aria-hidden />
              <span className="tracking-wide">{owner.phone_masked}</span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Eye className="size-3.5" aria-hidden />
                {isAuthenticated ? t("reveal") : t("loginToReveal")}
              </span>
            </button>
          )}
          {owner.has_zalo && (
            <button
              type="button"
              onClick={() => void openZalo()}
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0068ff] px-4 text-sm font-semibold text-white hover:bg-[#0057d9] disabled:opacity-60"
            >
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-[#0068ff]"
              >
                Zalo
              </span>
              {t("zalo")}
            </button>
          )}
          {!isAuthenticated && (
            <p className="text-center text-xs text-slate-500">{t("guestHint")}</p>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">{t("noPhone")}</p>
      )}
      {listingId ? (
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={openChat}
            disabled={startInquiry.isPending}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#123b70] px-4 text-sm font-semibold text-white hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:opacity-60"
          >
            <MessagesSquare className="size-4" aria-hidden />
            {tm("entry.chatWithOwner")}
          </button>
          <button
            type="button"
            onClick={() => (isAuthenticated ? setReporting(true) : goLogin())}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#9b3f31]"
          >
            <Flag className="size-3.5" aria-hidden />
            {tm("entry.reportListing")}
          </button>
          <SupportDialog
            open={reporting}
            onOpenChange={setReporting}
            category="LISTING_REPORT"
            relatedListingId={listingId}
            title={tm("report.listingTitle")}
            onOpened={(id) => openOwnConversation((href) => router.push(href), id)}
          />
        </div>
      ) : null}
    </div>
  );
}
