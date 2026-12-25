"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { useSaveReview } from "@/lib/api/listing-reviews";
import { toast } from "@/lib/utils/toast";
import { StarPicker } from "./Stars";

const MAX_COMMENT = 1000;

/** Stars and/or a comment. The same form writes, edits (`reviewId`) and replies (`parentId`, no stars). */
export function ReviewForm({
  listingId,
  reviewId,
  parentId,
  initial,
  withStars,
  onDone,
  onCancel,
}: {
  listingId: string;
  reviewId?: string;
  parentId?: string;
  initial?: { rating: number | null; comment: string | null };
  withStars: boolean;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const t = useTranslations("reviews");
  const save = useSaveReview();
  const [rating, setRating] = useState(initial?.rating ?? null);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const text = comment.trim();
  const label = parentId ? t("form.replyLabel") : t("form.commentLabel");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (save.isPending || (!rating && !text)) return;
    save.mutate(
      { id: reviewId, listingId, parentId, rating, comment: text || null },
      {
        onSuccess: () => {
          toast.success(t(reviewId ? "form.updated" : "form.sent"));
          setRating(null);
          setComment("");
          onDone?.();
        },
        onError: (error) => toast.apiError(error, t("form.failed")),
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {withStars && (
        <StarPicker
          value={rating}
          onChange={setRating}
          label={t("form.starsLabel")}
          disabled={save.isPending}
        />
      )}
      <Textarea
        aria-label={label}
        placeholder={label}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={MAX_COMMENT}
        rows={parentId ? 2 : 3}
        autoFocus={Boolean(parentId || reviewId)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={save.isPending || (!rating && !text)}
          className="inline-flex min-h-10 items-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t(reviewId ? "form.save" : parentId ? "form.reply" : "form.send")}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-full px-4 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            {t("form.cancel")}
          </button>
        )}
      </div>
    </form>
  );
}
