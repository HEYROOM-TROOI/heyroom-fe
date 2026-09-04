import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gradient-to-br from-blue-50 to-white">
      <div className="max-w-3xl w-full text-center space-y-8">
        <h1 className="text-6xl font-bold text-gray-900">🏠 HeyRoom</h1>
        <p className="text-2xl text-gray-700">
          Hệ thống quản lý và vận hành nhà cho thuê thông minh
        </p>
        <p className="text-lg text-gray-600">
          Tích hợp <strong>AI Agent</strong>, phân tích tiện ích và <strong>IoT</strong> monitoring
        </p>

        <div className="flex gap-4 justify-center mt-12">
          <Link href="/login">
            <Button size="lg">Đăng nhập</Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline">
              Đăng ký
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <FeatureCard
            icon="🏠"
            title="Quản lý cho thuê"
            description="Phòng, người thuê, hợp đồng, hóa đơn tự động"
          />
          <FeatureCard
            icon="🤖"
            title="AI Agent"
            description="Trợ lý AI trả lời và thực hiện tác vụ nghiệp vụ"
          />
          <FeatureCard
            icon="📊"
            title="IoT Realtime"
            description="Giám sát điện nước thời gian thực qua ESP32"
          />
        </div>

        <p className="text-sm text-gray-500 mt-16">
          Đồ án tốt nghiệp — Đại học Công nghệ Đồng Nai (DNTU)
        </p>
      </div>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-100">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
