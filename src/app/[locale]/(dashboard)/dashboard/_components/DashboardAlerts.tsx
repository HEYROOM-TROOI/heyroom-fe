import { AlertBanner } from "@/components/ui/alert-banner";

interface Props {
  billsOverdue: number;
  issuesNew: number;
}

export function DashboardAlerts({ billsOverdue, issuesNew }: Props) {
  if (billsOverdue === 0 && issuesNew === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {billsOverdue > 0 && (
        <AlertBanner
          variant="warning"
          title={`${billsOverdue} hóa đơn quá hạn cần xử lý`}
          description="Một số hóa đơn đã quá hạn thanh toán trên 7 ngày. Kiểm tra và liên hệ cư dân."
        />
      )}
      {issuesNew > 0 && (
        <AlertBanner
          variant="error"
          title={`${issuesNew} sự cố mới chưa được phân công`}
          description="Có sự cố mới chưa được giao cho kỹ thuật viên xử lý."
        />
      )}
    </div>
  );
}
