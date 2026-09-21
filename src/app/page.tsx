"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";

// ponytail: public landing placeholder. Guest = xem được. Auth user = có nút "Vào dashboard".
// Sections chỉ là scaffold — khi nhóm chốt yêu cầu, swap data fetching sau.
const SAMPLE_ROOMS = [
  { id: "1", name: "Phòng đơn — 20m²", price: "3.500.000₫", available: true },
  { id: "2", name: "Phòng đôi — 28m²", price: "4.500.000₫", available: false },
  { id: "3", name: "Phòng gia đình — 35m²", price: "6.000.000₫", available: true },
];

const SAMPLE_NEWS = [
  { id: "1", title: "Thông báo bảo trì hệ thống điện nước", date: "2026-09-05" },
  { id: "2", title: "Cập nhật quy định nội bộ khu trọ", date: "2026-08-28" },
  { id: "3", title: "Lịch đóng tiền phòng tháng 9/2026", date: "2026-08-20" },
];

export default function RootPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleEnterDashboard = () => {
    router.push("/dashboard");
  };

  return (
    <main className="bg-background text-foreground min-h-screen">
      {/* Hero */}
      <section className="border-b">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">HeyRoom</h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-base sm:text-lg">
            Hệ thống quản lý nhà trọ — tra cứu phòng, thanh toán, yêu cầu sửa chữa, tất cả ở
            một nơi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {mounted && isAuthenticated ? (
              <button
                onClick={handleEnterDashboard}
                className="bg-primary text-primary-foreground rounded-md px-5 py-2.5 text-sm font-medium hover:opacity-90"
              >
                Vào dashboard
              </button>
            ) : (
              <Link
                href="/login"
                className="bg-primary text-primary-foreground rounded-md px-5 py-2.5 text-sm font-medium hover:opacity-90"
              >
                Đăng nhập
              </Link>
            )}
            <a
              href="#rooms"
              className="hover:bg-accent rounded-md border px-5 py-2.5 text-sm font-medium"
            >
              Xem phòng trống
            </a>
          </div>
        </div>
      </section>

      {/* Rooms — placeholder list, swap with /api/v1/rooms later */}
      <section id="rooms" className="border-b">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <h2 className="text-xl font-semibold sm:text-2xl">Phòng trống</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Danh sách phòng hiện có — dữ liệu mẫu, sẽ nối API khi backend ready.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_ROOMS.map((room) => (
              <div
                key={room.id}
                className="bg-card text-card-foreground rounded-lg border p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{room.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      room.available
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {room.available ? "Còn trống" : "Đã thuê"}
                  </span>
                </div>
                <p className="mt-3 text-lg font-semibold">{room.price}</p>
                <p className="text-muted-foreground mt-1 text-xs">/ tháng</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News — placeholder, swap with /api/v1/posts later */}
      <section>
        <div className="mx-auto max-w-5xl px-6 py-12">
          <h2 className="text-xl font-semibold sm:text-2xl">Thông báo</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Tin tức và thông báo mới nhất — dữ liệu mẫu.
          </p>
          <ul className="bg-card mt-6 divide-y rounded-lg border">
            {SAMPLE_NEWS.map((news) => (
              <li key={news.id} className="px-5 py-4">
                <p className="font-medium">{news.title}</p>
                <p className="text-muted-foreground mt-1 text-xs">{news.date}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="text-muted-foreground mx-auto max-w-5xl px-6 py-8 text-sm">
          <p>HeyRoom © 2026 — University thesis project (L2 foundation)</p>
        </div>
      </footer>
    </main>
  );
}
