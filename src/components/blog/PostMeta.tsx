import { Clock } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";

/**
 * Shared byline for editorial cards: author display name, publish date and
 * reading time. Values come straight from the public post DTO — no invented
 * metrics (views/related counts) anywhere.
 */
export async function PostMeta({
  author,
  publishedAt,
  readingMinutes,
  size = "sm",
}: {
  author: string | null;
  publishedAt: string;
  readingMinutes: number;
  size?: "sm" | "xs";
}) {
  const t = await getTranslations("public.blog");
  const locale = await getLocale();
  const textSize = size === "xs" ? "text-[11px]" : "text-xs";
  return (
    <p className={`${textSize} flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500`}>
      {author && <span className="font-medium">{author}</span>}
      <time dateTime={publishedAt}>
        {new Date(publishedAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-US")}
      </time>
      <span className="inline-flex items-center gap-1">
        <Clock className={size === "xs" ? "size-3" : "size-3.5"} aria-hidden="true" />{" "}
        {readingMinutes} {t("minutes")}
      </span>
    </p>
  );
}
