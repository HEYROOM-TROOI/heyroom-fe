import { useTranslations } from "next-intl";
import type { PostEditorialCategory } from "@/api/models/postEditorialCategory";
import { cn } from "@/lib/utils";

const COLOR: Record<string, string> = {
  NEWS: "text-brand-navy",
  RENTAL_SKILL: "text-brand-orange",
  EXPERIENCE: "text-ntf-meter",
};

/** Topic name in the topic's own colour, so a long list can be scanned by topic. */
export function TopicLabel({
  category,
  className,
}: {
  category: PostEditorialCategory;
  className?: string;
}) {
  const t = useTranslations("public.blog.category");
  return (
    <span className={cn("block text-xs font-semibold", COLOR[category], className)}>
      {t(category)}
    </span>
  );
}
