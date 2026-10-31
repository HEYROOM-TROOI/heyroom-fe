import Link from "next/link";
import {
  Users,
  FileText,
  AlertTriangle,
  Bell,
  Megaphone,
  Building2,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const actions: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/tenants/create", label: "Thêm cư dân mới", icon: Users },
  { href: "/bills/create", label: "Tạo hóa đơn", icon: FileText },
  { href: "/issues/create", label: "Ghi nhận sự cố", icon: AlertTriangle },
  { href: "/notifications/create", label: "Gửi thông báo", icon: Bell },
  { href: "/posts/create", label: "Đăng bài mới", icon: Megaphone },
  { href: "/buildings", label: "Quản lý tòa nhà", icon: Building2 },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle>Thao tac nhanh</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col gap-2">
          {actions.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-[var(--surface-subtle)]"
              style={{ color: "var(--text-secondary)" }}
            >
              <Icon className="h-5 w-5" style={{ color: "var(--text-muted)" }} />
              {label}
              <ArrowRight className="ml-auto h-4 w-4" style={{ color: "var(--text-muted)" }} />
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
