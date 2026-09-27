import type { Metadata } from "next";
import { ArrowLeft, Check, CircleHelp, ClipboardCheck, ReceiptText } from "lucide-react";
import Link from "next/link";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";

export const metadata: Metadata = {
  title: "Cẩm nang thuê trọ",
  description: "Các câu hỏi và bước kiểm tra hữu ích trước khi đến xem và thuê phòng.",
};

const guides = [
  {
    id: "checklist-xem-phong",
    icon: ClipboardCheck,
    title: "Checklist xem phòng",
    intro: "Dành thời gian kiểm tra những điều có thể ảnh hưởng đến sinh hoạt hằng ngày.",
    points: [
      "Mở cửa sổ, kiểm tra ánh sáng và luồng thông gió.",
      "Thử khoá cửa, vòi nước, ổ cắm và các thiết bị được bàn giao.",
      "Quan sát lối đi, khu vực để xe và không gian dùng chung.",
      "Hỏi cách báo sự cố và thời gian chủ trọ thường hỗ trợ.",
    ],
  },
  {
    id: "chi-phi-thue",
    icon: ReceiptText,
    title: "Hỏi rõ các khoản phí",
    intro: "Đề nghị chủ trọ liệt kê các khoản để hai bên cùng nắm trước khi thống nhất.",
    points: [
      "Tiền thuê, tiền đặt cọc và ngày thanh toán hằng tháng.",
      "Cách tính điện, nước, internet, giữ xe và dịch vụ khác.",
      "Khoản nào tính theo người, theo phòng hoặc theo mức sử dụng.",
      "Cách ghi nhận chỉ số công tơ và xử lý khi cần đối chiếu.",
    ],
  },
  {
    id: "buoi-gap",
    icon: CircleHelp,
    title: "Chuẩn bị buổi gặp chủ trọ",
    intro:
      "Xem trực tiếp giúp bạn kiểm tra phòng và trao đổi điều kiện thuê với đúng người phụ trách.",
    points: [
      "Nhắn trước thời gian dự kiến và chờ chủ trọ xác nhận.",
      "Xác nhận địa chỉ, người sẽ gặp và số điện thoại liên hệ.",
      "Ghi lại câu hỏi còn thiếu để trao đổi tại chỗ.",
      "Chỉ thống nhất đặt cọc sau khi đã xem phòng và hiểu rõ các điều khoản.",
    ],
  },
];

export default function RentalGuidePage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <section className="border-b border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#123b70]"
          >
            <ArrowLeft className="size-4" /> Trang chủ
          </Link>
          <h1 className="mt-6 max-w-3xl text-4xl leading-tight font-semibold tracking-[-0.04em] text-slate-950 sm:text-5xl">
            Cẩm nang để buổi xem trọ rõ ràng hơn.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Một vài gợi ý thực tế để bạn chuẩn bị trước khi gặp chủ trọ. Hãy xác nhận giá, tình
            trạng phòng và điều kiện cụ thể trực tiếp với bên cho thuê.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <nav
          aria-label="Mục lục cẩm nang"
          className="flex flex-wrap gap-2 border-b border-[#e8e2d8] pb-6"
        >
          {guides.map(({ id, title }) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-[#123b70] hover:text-[#123b70]"
            >
              {title}
            </a>
          ))}
        </nav>
        <div className="divide-y divide-[#e8e2d8]">
          {guides.map(({ id, icon: Icon, title, intro, points }) => (
            <article key={id} id={id} className="scroll-mt-8 py-9 sm:py-11">
              <div className="grid gap-5 md:grid-cols-[0.75fr_1.25fr] md:gap-12">
                <div>
                  <Icon className="size-6 text-[#b85e15]" />
                  <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                    {title}
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">{intro}</p>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 border-t border-slate-300 py-3 text-sm leading-6 text-slate-700"
                    >
                      <Check className="mt-1 size-4 shrink-0 text-[#25644d]" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-4 border-t border-[#e8e2d8] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Sẵn sàng xem các không gian minh hoạ trên HeyRoom?
          </p>
          <Link
            href="/find-room"
            className="inline-flex items-center justify-center rounded-full bg-[#123b70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
          >
            Xem danh sách <ArrowLeft className="ml-2 size-4 rotate-180" />
          </Link>
        </div>
      </div>
      <PublicSiteFooter />
    </main>
  );
}
