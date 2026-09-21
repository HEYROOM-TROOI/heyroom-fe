import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import type { PostDetailSidebarProps } from "../../_types";
import { POST_STATUS_LABELS } from "../../_types";

type Props = PostDetailSidebarProps;

export function PostDetailSidebar({ post }: Props) {
  const normalizedStatus = String(post.status ?? "published").toLowerCase();
  const statusValue = POST_STATUS_LABELS[normalizedStatus] || post.status || "Không rõ";

  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex flex-col gap-4 text-sm">
          {[
            { label: "Trạng thái", value: "Đã đăng" },
            { label: "Người đăng", value: post.author },
            { label: "Phạm vi", value: post.scope },
            { label: "Đăng lúc", value: formatDateTime(post.publishedAt) },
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
