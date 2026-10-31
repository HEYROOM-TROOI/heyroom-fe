"use client";

import { useTranslations } from "next-intl";
import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useFormat } from "@/lib/i18n/use-format";
import { POST_SCOPE_LABEL_KEYS } from "../../_types";
import type { PostDetailContentProps } from "../../_types";
import { POST_STATUS_CONFIG } from "../../_types";

type Props = PostDetailContentProps;

export function PostDetailContent({ post }: Props) {
  const t = useTranslations("content");
  const fmt = useFormat();
  const normalizedStatus = String(post.status ?? "published").toLowerCase();
  const status = POST_STATUS_CONFIG[normalizedStatus] ?? {
    labelKey: null,
    variant: "secondary" as const,
  };
  const scopeLabelKey = POST_SCOPE_LABEL_KEYS[post.scope];

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Badge variant={status.variant}>
            {status.labelKey ? t(status.labelKey) : post.status || t("posts.status.unknown")}
          </Badge>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs text-blue-700"
            >
              {tag}
            </span>
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900">
          {post.title || t("posts.detail.untitled")}
        </h1>
        <div className="mt-2 flex items-center gap-3 text-sm text-gray-500">
          <div className="flex items-center gap-1.5">
            <Avatar name={post.author} size="sm" />
            {post.author}
          </div>
          <span>·</span>
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {fmt.dateTime(post.publishedAt)}
          </div>
          <span>·</span>
          <span>
            {t("posts.detail.scopeLabel", {
              scope: scopeLabelKey ? t(scopeLabelKey) : t("posts.scope.unknown"),
            })}
          </span>
        </div>
        <div className="mt-6 text-sm leading-7 whitespace-pre-wrap text-gray-700">
          {post.content}
        </div>
      </CardContent>
    </Card>
  );
}
