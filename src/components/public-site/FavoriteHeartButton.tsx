"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Heart, Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/stores";
import { useAddFavorite, useRemoveFavorite } from "@/lib/api/favorites";
import { noteGoodMoment } from "@/lib/pwa/install";
import { toast } from "@/lib/utils/toast";
import { usePathname, useRouter } from "@/i18n/navigation";

/**
 * Heart toggle for a listing. `saved` comes from the parent's batch status
 * query (one request per page, never per card); the button only owns the
 * mutation, its pending state and the guest login redirect.
 */
export function FavoriteHeartButton({
  listingId,
  listingTitle,
  saved,
  className = "",
}: {
  listingId: string;
  listingTitle?: string;
  saved: boolean;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("public.favoriteHeart");
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();
  // Transient override while the request is in flight: flips the heart right
  // away, rolls back to `saved` on error or success refetch.
  const [pendingSaved, setPendingSaved] = useState<boolean | null>(null);
  const isPending = addFavorite.isPending || removeFavorite.isPending;
  const shown = pendingSaved ?? saved;

  function goLogin() {
    // Read the live query string on click so the button works on both
    // statically rendered pages and SSR pages without a Suspense boundary.
    const query = typeof window === "undefined" ? "" : window.location.search;
    const returnTo = `${pathname}${query}`;
    router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  }

  function toggle() {
    if (isPending) return;
    if (!isHydrated || !isAuthenticated) {
      goLogin();
      return;
    }
    const next = !shown;
    setPendingSaved(next);
    const mutation = next ? addFavorite : removeFavorite;
    mutation.mutate(listingId, {
      onSuccess: () => {
        setPendingSaved(null);
        if (next) noteGoodMoment();
        toast.success(
          next
            ? listingTitle
              ? t("savedWithTitle", { title: listingTitle })
              : t("savedNoTitle")
            : listingTitle
              ? t("removedWithTitle", { title: listingTitle })
              : t("removedNoTitle"),
        );
      },
      onError: (error) => {
        setPendingSaved(null);
        toast.apiError(error, t("updateError"));
      },
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={shown}
      aria-label={
        shown
          ? t("removeAria", { title: listingTitle ?? t("thisListing") })
          : t("saveAria", { title: listingTitle ?? t("thisListing") })
      }
      className={`isolate inline-flex size-11 items-center justify-center rounded-full text-white before:absolute before:size-8 before:rounded-full before:bg-black/50 before:transition-colors hover:before:bg-black/70 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70 ${className}`}
    >
      {isPending ? (
        <Loader2 className="relative size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={`relative size-4 transition ${shown ? "fill-[#ff385c] text-[#ff385c]" : "text-white"}`}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
