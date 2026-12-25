"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  BadgeCheck,
  Home,
  KeyRound,
  MessageSquareText,
  Reply,
  ShieldCheck,
  Smile,
  Star,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  useDeleteReview,
  useListingReviews,
  type ListingReview,
  type ListingReviewReply,
  type ReviewLabel,
} from "@/lib/api/listing-reviews";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { ReviewForm } from "./ReviewForm";
import { Stars } from "./Stars";

export const REVIEWS_ANCHOR = "danh-gia";

const OWNER_STYLE = "bg-brand-orange-soft text-brand-orange";
const TENANT_STYLE = "bg-[#edf3fb] text-brand-navy";
const LABELS: Record<ReviewLabel, { Icon: LucideIcon; style: string }> = {
  ADMIN: { Icon: ShieldCheck, style: "bg-brand-navy text-white" },
  OWNER: { Icon: KeyRound, style: OWNER_STYLE },
  OWNER_FRIENDLY: { Icon: Smile, style: OWNER_STYLE },
  OWNER_TRUSTED: { Icon: BadgeCheck, style: OWNER_STYLE },
  TENANT: { Icon: Home, style: TENANT_STYLE },
  TENANT_FRIENDLY: { Icon: Smile, style: TENANT_STYLE },
  TENANT_TRUSTED: { Icon: BadgeCheck, style: TENANT_STYLE },
};

function LabelTag({ label }: { label: ReviewLabel }) {
  const t = useTranslations("reviews.labels");
  const { Icon, style } = LABELS[label];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap",
        style,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {t(label)}
    </span>
  );
}

/** "★ 4,5 · 12 lượt" under the listing title; jumps to the reviews. */
export function ListingRatingLink({ listingId }: { listingId: string }) {
  const t = useTranslations("reviews");
  const fmt = useFormat();
  const summary = useListingReviews(listingId).data?.pages[0]?.data?.summary;
  if (!summary) return null;
  return (
    <a
      href={`#${REVIEWS_ANCHOR}`}
      className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#123b70]"
    >
      <Star
        className={cn(
          "size-4",
          summary.count ? "fill-amber-400 text-amber-400" : "text-slate-400",
        )}
        aria-hidden
      />
      {summary.average !== null && (
        <strong className="font-semibold text-slate-900">{fmt.number(summary.average)}</strong>
      )}
      <span className="underline underline-offset-4">
        {summary.count ? t("ratingCount", { count: summary.count }) : t("noRatings")}
      </span>
    </a>
  );
}

export function ListingReviews({ listingId }: { listingId: string }) {
  const t = useTranslations("reviews");
  const fmt = useFormat();
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const query = useListingReviews(listingId);
  const remove = useDeleteReview();
  const [deleting, setDeleting] = useState<string | null>(null);
  const first = query.data?.pages[0]?.data;
  // A review written while paging moves the rows down: show each one once.
  const rows = [
    ...new Map(
      (query.data?.pages ?? []).flatMap((page) =>
        (page.data?.rows ?? []).map((row) => [row.id, row] as const),
      ),
    ).values(),
  ];

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting, {
      onSuccess: () => toast.success(t("deleted")),
      onError: (error) => toast.apiError(error),
      onSettled: () => setDeleting(null),
    });
  };

  return (
    <section id={REVIEWS_ANCHOR} className="scroll-mt-6 border-t border-[#e8e2d8] pt-8">
      <div className="flex items-center gap-3">
        <Star className="size-5 text-[#b85e15]" aria-hidden />
        <h2 className="text-xl font-semibold">{t("title")}</h2>
      </div>

      {query.isLoading ? (
        <div className="mt-5 h-32 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />
      ) : !first ? (
        <p className="mt-4 text-sm text-slate-600">
          {t("loadError")}{" "}
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold text-[#123b70] underline underline-offset-4"
          >
            {t("retry")}
          </button>
        </p>
      ) : (
        <>
          {first.summary.average !== null && (
            <div className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-5">
              <div>
                <p className="text-5xl font-semibold tracking-tight text-slate-950 tabular-nums">
                  {fmt.number(first.summary.average)}
                </p>
                <Stars value={first.summary.average} className="mt-2 h-5 w-[6.25rem]" />
                <p className="mt-1 text-sm text-slate-500">
                  {t("ratingCount", { count: first.summary.count })}
                </p>
              </div>
              <ul className="min-w-56 flex-1 space-y-1.5 sm:max-w-sm">
                {[5, 4, 3, 2, 1].map((star) => {
                  const people = first.summary.stars[star - 1];
                  return (
                    <li key={star} className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="flex w-7 items-center gap-1 tabular-nums">
                        {star}
                        <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
                      </span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <span
                          className="block h-full rounded-full bg-amber-400"
                          style={{ width: `${(people / first.summary.count) * 100}%` }}
                        />
                      </span>
                      <span className="w-6 text-right tabular-nums">{people}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-6 rounded-xl border border-[#e8e2d8] bg-white p-4 sm:p-5">
            {isAuthenticated ? (
              <ReviewForm
                // The stars disappear from the form once given; editing happens on the review itself.
                key={first.my_rating?.id ?? "new"}
                listingId={listingId}
                withStars={first.can_rate && !first.my_rating}
              />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">{t("guestHint")}</p>
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/login?returnTo=${encodeURIComponent(pathname)}`)
                  }
                  className="min-h-10 rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
                >
                  {t("signIn")}
                </button>
              </div>
            )}
          </div>

          {rows.length ? (
            <ul className="mt-2 divide-y divide-[#e8e2d8]">
              {rows.map((review) => (
                <ReviewItem
                  key={review.id}
                  review={review}
                  listingId={listingId}
                  canRate={first.can_rate}
                  ownRatingId={first.my_rating?.id}
                  canReply={isAuthenticated}
                  onDelete={setDeleting}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <MessageSquareText className="size-4" aria-hidden /> {t("empty")}
            </p>
          )}
          {query.hasNextPage && (
            <button
              type="button"
              onClick={() => void query.fetchNextPage()}
              disabled={query.isFetchingNextPage}
              className="mt-2 min-h-10 rounded-full border border-[#123b70] px-5 text-sm font-semibold text-[#123b70] hover:bg-[#edf3fb] disabled:opacity-60"
            >
              {t("more")}
            </button>
          )}
        </>
      )}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        variant="delete"
        title={t("deleteTitle")}
        description={t("deleteDescription")}
        confirmLabel={t("delete")}
        isLoading={remove.isPending}
        onConfirm={confirmDelete}
      />
    </section>
  );
}

const ACTION =
  "inline-flex items-center gap-1 rounded py-1 text-xs font-semibold text-slate-500 hover:text-[#123b70]";

function ReviewItem({
  review,
  listingId,
  canRate = false,
  ownRatingId,
  canReply = false,
  onDelete,
}: {
  review: ListingReview | ListingReviewReply;
  listingId: string;
  canRate?: boolean;
  ownRatingId?: string;
  canReply?: boolean;
  onDelete: (id: string) => void;
}) {
  const t = useTranslations("reviews");
  const fmt = useFormat();
  const [open, setOpen] = useState<"edit" | "reply" | null>(null);
  const close = () => setOpen(null);
  const replies = "replies" in review ? review.replies : [];
  const name = review.author_name ?? t("anonymous");

  return (
    <li className="flex gap-3 py-5">
      <Avatar name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-semibold text-slate-900">{name}</span>
          {review.label && <LabelTag label={review.label} />}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
          {review.rating !== null && <Stars value={review.rating} />}
          <time dateTime={review.created_at}>{fmt.dateTime(review.created_at)}</time>
          {review.edited && <span>· {t("edited")}</span>}
        </p>

        {open === "edit" ? (
          <div className="mt-3">
            <ReviewForm
              listingId={listingId}
              reviewId={review.id}
              initial={review}
              withStars={canRate && (!ownRatingId || ownRatingId === review.id)}
              onDone={close}
              onCancel={close}
            />
          </div>
        ) : (
          <>
            {review.comment && (
              <p className="mt-2 text-sm leading-6 break-words whitespace-pre-line text-slate-700">
                {review.comment}
              </p>
            )}
            <div className="mt-1 flex flex-wrap gap-x-4">
              {canReply && (
                <button type="button" className={ACTION} onClick={() => setOpen("reply")}>
                  <Reply className="size-3.5" aria-hidden /> {t("reply")}
                </button>
              )}
              {review.is_mine && (
                <button type="button" className={ACTION} onClick={() => setOpen("edit")}>
                  {t("edit")}
                </button>
              )}
              {review.can_delete && (
                <button
                  type="button"
                  className={cn(ACTION, "hover:text-[#9b3f31]")}
                  onClick={() => onDelete(review.id)}
                >
                  {t("delete")}
                </button>
              )}
            </div>
          </>
        )}

        {replies.length > 0 && (
          <ul className="mt-2 border-l-2 border-[#e8e2d8] pl-4">
            {replies.map((reply) => (
              <ReviewItem
                key={reply.id}
                review={reply}
                listingId={listingId}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
        {open === "reply" && (
          <div className="mt-3">
            <ReviewForm
              listingId={listingId}
              parentId={review.id}
              withStars={false}
              onDone={close}
              onCancel={close}
            />
          </div>
        )}
      </div>
    </li>
  );
}
