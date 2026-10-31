"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { useFormat } from "@/lib/i18n/use-format";
import { POST_SCOPE_LABEL_KEYS } from "../../_types";
import type { PostDetailSidebarProps } from "../../_types";
import { POST_STATUS_LABEL_KEYS } from "../../_types";

type Props = PostDetailSidebarProps;

export function PostDetailSidebar({ post }: Props) {
  const t = useTranslations("content");
  const fmt = useFormat();
  const normalizedStatus = String(post.status ?? "published").toLowerCase();
  const statusLabelKey = POST_STATUS_LABEL_KEYS[normalizedStatus];
  const statusValue = statusLabelKey
    ? t(statusLabelKey)
    : post.status || t("posts.status.unknown");
  const scopeLabelKey = POST_SCOPE_LABEL_KEYS[post.scope];

  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex flex-col gap-4 text-sm">
          {[
            { label: t("posts.detail.sidebarStatus"), value: statusValue },
            { label: t("posts.detail.sidebarAuthor"), value: post.author },
            {
              label: t("posts.detail.sidebarScope"),
              value: scopeLabelKey ? t(scopeLabelKey) : t("posts.scope.unknown"),
            },
            {
              label: t("posts.detail.sidebarPublishedAt"),
              value: fmt.dateTime(post.publishedAt),
            },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="font-medium text-gray-900">{value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
