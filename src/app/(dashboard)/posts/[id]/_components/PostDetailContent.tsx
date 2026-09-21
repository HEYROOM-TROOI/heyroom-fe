import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import type { PostDetailContentProps } from "../../_types";
import { POST_STATUS_CONFIG } from "../../_types";

type Props = PostDetailContentProps;

export function PostDetailContent({ post }: Props) {
  const normalizedStatus = String(post.status ?? "published").toLowerCase();
  const status = POST_STATUS_CONFIG[normalizedStatus] ?? {
    label: post.status || "Không rõ",
    variant: "secondary",
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Badge variant="success">Đã đăng</Badge>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs text-blue-700"
            >
              {tag}
            </span>
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{post.title}</h1>
        <div className="mt-2 flex items-center gap-3 text-sm text-gray-500">
          <div className="flex items-center gap-1.5">
            <Avatar name={post.author} size="sm" />
            {post.author}
          </div>
          <span>·</span>
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDateTime(post.publishedAt)}
          </div>
          <span>·</span>
          <span>Phạm vi: {post.scope}</span>
        </div>
        <div className="mt-6 text-sm leading-7 whitespace-pre-wrap text-gray-700">
          {post.content}
        </div>
      </CardContent>
    </Card>
  );
}
