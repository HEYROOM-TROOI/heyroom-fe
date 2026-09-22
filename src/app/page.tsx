"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  FileSignature,
  Home,
  KeyRound,
  LayoutDashboard,
  MapPin,
  RadioTower,
  ReceiptText,
  Search,
  ShieldCheck,
  UserRoundCheck,
  Wrench,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores";

const rooms = [
  [
    "Studio đầy đủ nội thất",
    "Quận 7 · 24 m²",
    "3.500.000₫",
    "/landing/property-apartment.jpg",
  ],
  ["Căn hộ một phòng ngủ", "Bình Thạnh · 36 m²", "5.200.000₫", "/landing/property-house.jpg"],
  [
    "Nhà cho thuê dành cho gia đình",
    "Thủ Đức · 42 m²",
    "6.800.000₫",
    "/landing/property-villa.jpg",
  ],
];

const categories = [
  {
    icon: Building2,
    title: "Căn hộ dịch vụ",
    description: "Cho thuê theo phòng hoặc căn hộ độc lập",
    image: "/landing/property-apartment.jpg",
  },
  {
    icon: Home,
    title: "Nhà trọ & phòng ở",
    description: "Quản lý theo dãy, tầng, phòng và giường",
    image: "/landing/property-house.jpg",
  },
  {
    icon: KeyRound,
    title: "Nhà nguyên căn",
    description: "Không gian thuê dài hạn cho hộ gia đình",
    image: "/landing/property-villa.jpg",
  },
];

const workflows = [
  {
    icon: Search,
    title: "Chọn đúng không gian",
    text: "Khám phá loại hình phù hợp và xem thông tin phòng rõ ràng.",
  },
  {
    icon: FileSignature,
    title: "Kết nối minh bạch",
    text: "Hợp đồng, thông báo và các mốc thuê đều có một nơi để theo dõi.",
  },
  {
    icon: ReceiptText,
    title: "Vận hành đúng nhịp",
    text: "Hoá đơn, thanh toán và yêu cầu sửa chữa được xử lý theo luồng.",
  },
];

const modules = [
  { icon: Building2, title: "Property & phòng", state: "M1 · Domain core" },
  { icon: UserRoundCheck, title: "Khách thuê & hợp đồng", state: "M1 · Domain core" },
  { icon: ReceiptText, title: "Hoá đơn & thanh toán", state: "M1 · Domain core" },
  { icon: RadioTower, title: "Điện nước IoT", state: "M3 · Realtime" },
];

const features = [
  {
    icon: Building2,
    title: "Tổng quan rõ ràng",
    description:
      "Tập trung toàn bộ khu nhà, phòng và cư dân trong một không gian dễ theo dõi.",
  },
  {
    icon: CreditCard,
    title: "Thu chi đúng hạn",
    description: "Theo dõi hoá đơn và nhắc thanh toán theo kỳ, không bỏ sót khoản cần xử lý.",
  },
  {
    icon: Wrench,
    title: "Xử lý sự cố gọn gàng",
    description: "Ghi nhận yêu cầu, phân công và cập nhật tiến độ minh bạch cho mọi bên.",
  },
];

export default function RootPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const destination = isAuthenticated ? "/dashboard" : "/register";

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#fbfaf7] text-slate-900">
      <header className="absolute inset-x-0 top-0 z-20">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <Link href="/" aria-label="HeyRoom - Trang chủ">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              priority
              className="h-auto w-36 sm:w-40"
            />
          </Link>
          <div className="hidden items-center gap-8 text-sm font-medium text-slate-700 md:flex">
            <a href="#tinh-nang" className="hover:text-[#e88022]">
              Tính năng
            </a>
            <a href="#phong-trong" className="hover:text-[#e88022]">
              Phòng tham khảo
            </a>
            <a href="#van-hanh" className="hover:text-[#e88022]">
              Vận hành
            </a>
          </div>
          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            className="rounded-full border border-slate-300 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 backdrop-blur transition hover:border-[#e88022] hover:text-[#c96a13] sm:px-5"
          >
            {isAuthenticated ? "Vào dashboard" : "Đăng nhập"}
          </Link>
        </nav>
      </header>

      <section className="relative isolate overflow-hidden border-b border-[#e8e2d8] bg-[#f1eee7] pt-28 sm:pt-32">
        <div
          className="absolute inset-0 bg-[url('/thumnail.png')] bg-cover bg-[center]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(90deg,#f1eee7_0%,#f1eee7_34%,rgba(241,238,231,0.88)_49%,rgba(241,238,231,0.22)_68%,rgba(18,59,112,0.08)_100%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-end px-5 pb-14 sm:px-8 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-24">
          <div className="max-w-xl">
            <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#b85e15]">
              <span className="h-px w-8 bg-[#e88022]" /> QUẢN LÝ NHÀ TRỌ THÔNG MINH
            </p>
            <h1 className="text-5xl leading-[0.98] font-semibold tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-7xl">
              Mỗi căn phòng đều được chăm sóc chu đáo.
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
              HeyRoom giúp chủ trọ vận hành phòng, khách thuê, hợp đồng và hoá đơn trong một
              nhịp làm việc nhẹ nhàng hơn.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href={destination}
                className="inline-flex items-center gap-2 rounded-full bg-[#123b70] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(18,59,112,0.55)] transition hover:bg-[#0d2f5b]"
              >
                {isAuthenticated ? "Mở dashboard" : "Bắt đầu với HeyRoom"}{" "}
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#tinh-nang"
                className="rounded-full px-4 py-3 text-sm font-semibold text-slate-700 hover:text-[#c96a13]"
              >
                Khám phá cách hoạt động
              </a>
            </div>
          </div>
          <div className="relative mt-12 hidden justify-self-end lg:block">
            <div className="w-60 border border-white/70 bg-white/90 p-5 shadow-[0_20px_45px_-25px_rgba(15,23,42,0.4)] backdrop-blur">
              <p className="text-xs font-medium text-slate-500">Hôm nay</p>
              <p className="mt-5 text-3xl font-semibold tracking-tight">08</p>
              <p className="mt-1 text-sm text-slate-600">việc cần theo dõi</p>
              <p className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-500">
                Minh hoạ giao diện vận hành
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="lo-trinh" className="bg-[#ede7dc]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10 lg:py-28">
          <div>
            <p className="text-sm font-semibold text-[#b85e15]">ĐANG MỞ RỘNG THEO ROADMAP</p>
            <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              Một nền tảng lớn dần cùng khu nhà của bạn.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-600">
              Foundation đã sẵn sàng cho xác thực, phân quyền, file, audit và thông báo. Các
              module nghiệp vụ sẽ được thêm theo thứ tự có ích nhất cho hành trình thuê.
            </p>
            <Link
              href={destination}
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              Khám phá HeyRoom <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid gap-px overflow-hidden border border-[#d8cfc0] bg-[#d8cfc0] sm:grid-cols-2">
            {modules.map(({ icon: Icon, title, state }) => (
              <article key={title} className="bg-[#f8f5ef] p-7">
                <Icon className="size-6 text-[#e88022]" />
                <h3 className="mt-12 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm text-slate-600">{state}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-28">
          <div className="relative min-h-96 overflow-hidden">
            <Image
              src="/landing/community.jpg"
              alt="Cộng đồng cư dân minh hoạ"
              fill
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center">
            <LayoutDashboard className="size-6 text-[#e88022]" />
            <h2 className="mt-8 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              Một trải nghiệm riêng cho từng vai trò.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-600">
              Khách vãng lai tìm phòng không cần đăng nhập. Chủ nhà vận hành trên dashboard.
              Khách thuê theo dõi hoá đơn và báo sự cố. Nhân viên nhận việc theo phạm vi được
              phân quyền.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
              <p className="border-t border-slate-300 pt-3 font-semibold">Khách tìm phòng</p>
              <p className="border-t border-slate-300 pt-3 font-semibold">Chủ nhà</p>
              <p className="border-t border-slate-300 pt-3 font-semibold">Khách thuê</p>
              <p className="border-t border-slate-300 pt-3 font-semibold">
                Nhân viên kỹ thuật
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="tinh-nang"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28"
      >
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <h2 className="max-w-md text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
            Một nơi yên tâm để vận hành cả khu nhà.
          </h2>
          <p className="max-w-xl text-base leading-7 text-slate-600">
            Không phải đổi qua lại giữa tin nhắn, bảng tính và ghi chú. HeyRoom tạo ra một dòng
            công việc rõ ràng, để bạn biết điều gì đang diễn ra và điều gì cần tiếp theo.
          </p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden border border-[#e8e2d8] bg-[#e8e2d8] md:grid-cols-3">
          {features.map(({ icon: FeatureIcon, title, description }) => {
            return (
              <article key={title} className="bg-[#fbfaf7] p-7 sm:p-8">
                <FeatureIcon className="size-6 text-[#e88022]" strokeWidth={1.7} />
                <h3 className="mt-10 text-xl font-semibold tracking-[-0.02em]">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="danh-muc" className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Tìm đúng loại hình cho nhu cầu của bạn.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                Các danh mục sẽ trở thành bộ lọc tìm phòng công khai khi module Property và
                Room được kết nối ở giai đoạn tiếp theo.
              </p>
            </div>
            <span className="text-sm font-semibold text-[#b85e15]">Danh mục dự kiến</span>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {categories.map(({ icon: Icon, title, description, image }) => (
              <article
                key={title}
                className="group relative min-h-80 overflow-hidden bg-slate-900"
              >
                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.03)_30%,rgba(15,23,42,0.82)_100%)]" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <Icon className="size-5 text-[#f6a12d]" />
                  <h3 className="mt-10 text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
            Từ tìm phòng đến ở yên tâm.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            HeyRoom được thiết kế để nối trải nghiệm của khách thuê với nhịp vận hành của chủ
            nhà — không phải là một website rời rạc.
          </p>
        </div>
        <ol className="mt-14 grid gap-8 md:grid-cols-3">
          {workflows.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative border-t border-slate-300 pt-6">
              <span className="text-sm font-semibold text-[#b85e15]">0{index + 1}</span>
              <Icon className="mt-8 size-6 text-[#123b70]" />
              <h3 className="mt-6 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="phong-trong" className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Không gian để gọi là nhà.
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                Dữ liệu minh hoạ — danh sách thực tế sẽ được kết nối khi API phòng sẵn sàng.
              </p>
            </div>
            <span className="text-sm font-semibold text-[#b85e15]">
              Khám phá không gian sống
            </span>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {rooms.map(([name, detail, price, image], index) => (
              <article
                key={name}
                className="group overflow-hidden border border-slate-200 bg-white transition-shadow hover:shadow-[0_18px_35px_-24px_rgba(15,23,42,0.55)]"
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={image}
                    alt="Không gian bất động sản minh hoạ"
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-4 left-4 bg-white px-3 py-1.5 text-xs font-semibold text-[#b85e15]">
                    {index === 1 ? "Sắp có" : "Còn trống"}
                  </span>
                </div>
                <div className="p-6">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="size-3.5" /> {detail}
                  </p>
                  <h3 className="mt-4 text-lg font-semibold">{name}</h3>
                  <div className="mt-6 flex items-end justify-between">
                    <p className="text-base font-semibold text-[#123b70]">
                      {price}
                      <span className="ml-1 text-xs font-normal text-slate-500">/ tháng</span>
                    </p>
                    <KeyRound className="size-4 text-[#e88022]" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="van-hanh"
        className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-28"
      >
        <div className="relative min-h-96 overflow-hidden bg-[#123b70] p-8 text-white sm:p-12">
          <div className="absolute inset-0 bg-[url('/thumnail.png')] bg-cover bg-center opacity-20 mix-blend-luminosity" />
          <div className="relative">
            <ShieldCheck className="size-7 text-[#f6a12d]" />
            <h2 className="mt-16 max-w-sm text-3xl leading-tight font-semibold tracking-[-0.035em]">
              Tin cậy trong từng thao tác quản lý.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-blue-100">
              Các luồng nền tảng như phiên đăng nhập, quyền truy cập và nhật ký hoạt động được
              giữ nguyên theo kiến trúc HeyRoom hiện tại.
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#b85e15]">CÙNG MỘT NHỊP VẬN HÀNH</p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
            Sáng rõ cho chủ trọ. Chủ động cho người thuê.
          </h2>
          <ul className="mt-8 space-y-4 text-sm text-slate-600">
            {[
              "Theo dõi thông báo và công việc quan trọng mỗi ngày.",
              "Quản lý thông tin cư dân, hợp đồng và thanh toán có tổ chức.",
              "Giữ trải nghiệm thân thiện mà không đánh đổi sự chặt chẽ của hệ thống.",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-[#e88022]" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/register"
            className="mt-9 inline-flex w-fit items-center gap-2 border-b border-[#e88022] pb-2 text-sm font-semibold hover:text-[#b85e15]"
          >
            Tạo tài khoản <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
      <footer className="border-t border-[#e8e2d8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <Image
            src="/ThumnailSeo.png"
            alt="HeyRoom"
            width={728}
            height={355}
            className="h-auto w-28"
          />
          <p>© 2026 HeyRoom. Nền tảng quản lý nhà cho thuê.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-[#b85e15]">
              Chính sách
            </Link>
            <Link href="/login" className="hover:text-[#b85e15]">
              Đăng nhập
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
