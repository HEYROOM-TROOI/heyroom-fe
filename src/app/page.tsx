"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Compass,
  CreditCard,
  FileSignature,
  Home,
  KeyRound,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  ReceiptText,
  Search,
  ShieldCheck,
  UserRoundCheck,
  Wrench,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { DEMO_LISTINGS, formatMonthlyRent } from "@/lib/public-marketplace/demo-listings";
import { useAuthStore } from "@/lib/stores";

const categories = [
  {
    icon: Building2,
    title: "Căn hộ dịch vụ",
    description: "Cho thuê theo phòng hoặc căn hộ độc lập",
    image: "/landing/property-apartment.jpg",
    kind: "studio",
  },
  {
    icon: Home,
    title: "Nhà trọ & phòng ở",
    description: "Quản lý theo dãy, tầng, phòng và giường",
    image: "/landing/property-house.jpg",
    kind: "room",
  },
  {
    icon: KeyRound,
    title: "Nhà nguyên căn",
    description: "Không gian thuê dài hạn cho hộ gia đình",
    image: "/landing/property-villa.jpg",
    kind: "house",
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
  {
    icon: Search,
    title: "Khách tìm trọ",
    state: "Khám phá khu vực và xem thông tin trước khi liên hệ.",
  },
  {
    icon: Building2,
    title: "Chủ trọ",
    state: "Quản lý nhiều khu nhà, phòng và người thuê theo phạm vi.",
  },
  {
    icon: UserRoundCheck,
    title: "Người thuê",
    state: "Theo dõi việc thuê, thông báo và yêu cầu hỗ trợ.",
  },
  {
    icon: LayoutDashboard,
    title: "Quản trị HeyRoom",
    state: "Vận hành tài khoản và dịch vụ trên toàn nền tảng.",
  },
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
      <PublicSiteHeader />

      <section className="relative isolate overflow-hidden border-b border-[#e8e2d8] bg-[#f1eee7] pt-28 sm:pt-32">
        <div
          className="absolute inset-0 bg-[url('/thumnail.png')] bg-cover bg-[center]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(90deg,#f1eee7_0%,#f1eee7_34%,rgba(241,238,231,0.88)_49%,rgba(241,238,231,0.22)_68%,rgba(18,59,112,0.08)_100%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-end px-5 pb-14 sm:px-8 sm:pb-20 lg:grid-cols-[1.08fr_0.92fr] lg:px-10 lg:pb-24">
          <div className="max-w-xl">
            <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#b85e15]">
              <span className="h-px w-8 bg-[#e88022]" /> TÌM TRỌ VÀ QUẢN LÝ NƠI Ở
            </p>
            <h1 className="text-5xl leading-[0.98] font-semibold tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-7xl">
              Tìm nơi ở phù hợp. Thuê trọ an tâm hơn.
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
              Xem thông tin khu nhà, phòng và khu vực trước khi liên hệ. Khi đã thuê, người
              thuê và chủ trọ tiếp tục làm việc trong cùng một hệ thống.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/find-room"
                className="inline-flex items-center gap-2 rounded-full bg-[#123b70] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(18,59,112,0.55)] transition hover:bg-[#0d2f5b]"
              >
                Tìm nhà trọ <ArrowRight className="size-4" />
              </Link>
              <Link
                href={destination}
                className="rounded-full px-4 py-3 text-sm font-semibold text-slate-700 hover:text-[#c96a13]"
              >
                {isAuthenticated ? "Mở không gian quản lý" : "Dành cho chủ trọ"}
              </Link>
            </div>
            <form
              action="/find-room"
              method="get"
              className="mt-7 grid gap-3 border border-white/80 bg-white p-3 shadow-[0_20px_45px_-30px_rgba(15,23,42,0.5)] sm:grid-cols-[1fr_auto]"
            >
              <label className="sr-only" htmlFor="home-search-location">
                Khu vực muốn tìm
              </label>
              <span className="relative">
                <MapPin className="pointer-events-none absolute top-3.5 left-3 size-4 text-slate-400" />
                <input
                  id="home-search-location"
                  name="q"
                  placeholder="Bạn muốn tìm ở khu vực nào?"
                  className="h-11 w-full border border-slate-200 pr-3 pl-10 text-sm outline-none focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20"
                />
              </span>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#e88022] px-5 text-sm font-semibold text-slate-950 transition hover:bg-[#f19a45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85e15]"
              >
                <Search className="size-4" /> Tìm kiếm
              </button>
            </form>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Khách có thể xem trang công khai mà không cần đăng nhập.
            </p>
          </div>
          <div className="relative mt-12 hidden max-w-sm justify-self-end lg:block">
            <div className="border border-white/80 bg-white p-6 shadow-[0_20px_45px_-25px_rgba(15,23,42,0.4)]">
              <Compass className="size-6 text-[#e88022]" />
              <h2 className="mt-5 text-xl font-semibold text-slate-950">
                Từ tìm phòng đến nhận nhà
              </h2>
              <ol className="mt-5 space-y-4 text-sm text-slate-600">
                {[
                  "Xem thông tin và khu vực",
                  "Liên hệ hoặc hẹn chủ trọ",
                  "Gặp trực tiếp, thống nhất việc thuê",
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f1eee7] text-xs font-semibold text-[#123b70]">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section id="gioi-thieu" className="bg-[#ede7dc]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10 lg:py-28">
          <div>
            <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              Một hành trình rõ ràng cho mỗi người.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-600">
              HeyRoom hướng tới việc kết nối người đang tìm trọ với chủ nhà, rồi tiếp tục hỗ
              trợ việc quản lý sau khi hai bên thống nhất thuê.
            </p>
            <Link
              href="/find-room"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              Bắt đầu tìm trọ <ArrowRight className="size-4" />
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

      <section id="dich-vu" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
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
                Chọn loại không gian trước, sau đó lọc theo khu vực và mức thuê.
              </p>
            </div>
            <Link
              href="/find-room"
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              Xem danh mục <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {categories.map(({ icon: Icon, title, description, image, kind }) => (
              <Link
                key={title}
                href={`/find-room?kind=${kind}`}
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
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white">
                    Xem mẫu <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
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

      <section id="cam-nang" className="border-y border-[#e8e2d8] bg-[#f1eee7]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Một vài điều nên chuẩn bị trước buổi xem trọ.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                Cẩm nang giúp người thuê biết nên hỏi gì và cần kiểm tra gì khi gặp chủ trọ.
              </p>
            </div>
            <Link
              href="/blog"
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              Xem cẩm nang <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Checklist xem phòng",
                text: "Quan sát ánh sáng, thông gió, khoá cửa và khu vực sinh hoạt chung.",
                icon: Home,
                id: "checklist-xem-phong",
              },
              {
                title: "Hỏi rõ các khoản phí",
                text: "Ghi lại tiền thuê, điện nước, dịch vụ và thời điểm thanh toán.",
                icon: ReceiptText,
                id: "chi-phi-thue",
              },
              {
                title: "Chuẩn bị buổi gặp",
                text: "Hẹn giờ trước, xác nhận địa chỉ và trao đổi điều kiện thuê trực tiếp.",
                icon: MessageCircle,
                id: "buoi-gap",
              },
            ].map(({ title, text, icon: Icon, id }) => (
              <Link
                key={id}
                href={`/blog#${id}`}
                className="group border-t border-slate-400 pt-5"
              >
                <Icon className="size-5 text-[#b85e15]" />
                <h3 className="mt-5 text-lg font-semibold text-slate-950 group-hover:text-[#123b70]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70]">
                  Đọc hướng dẫn <ArrowRight className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="phong-trong" className="border-y border-[#e8e2d8] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Xem thử một trang trọ trên HeyRoom.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                Các thẻ dưới đây là mẫu giao diện, không phải tin cho thuê đang hoạt động. Tin
                thật sẽ xuất hiện sau khi chủ trọ đăng công khai.
              </p>
            </div>
            <Link
              href="/find-room"
              className="text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
            >
              Mở trang tìm trọ <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {DEMO_LISTINGS.map((listing) => (
              <article
                key={listing.slug}
                className="group overflow-hidden border border-slate-200 bg-white transition-shadow hover:shadow-[0_18px_35px_-24px_rgba(15,23,42,0.55)]"
              >
                <Link href={`/find-room/${listing.slug}`} className="block">
                  <div className="relative h-56 overflow-hidden bg-[#e9e2d6]">
                    <Image
                      src={listing.image}
                      alt={`${listing.title} — ảnh không gian minh hoạ`}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-4 left-4 bg-white px-3 py-1.5 text-xs font-semibold text-[#8b541b]">
                      Mẫu minh hoạ
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="size-3.5" /> {listing.addressLabel}
                    </p>
                    <h3 className="mt-4 text-lg font-semibold">{listing.title}</h3>
                    <div className="mt-6 flex items-end justify-between">
                      <p className="text-base font-semibold text-[#123b70]">
                        {formatMonthlyRent(listing.price)}
                        <span className="ml-1 text-xs font-normal text-slate-500">
                          / tháng · ví dụ
                        </span>
                      </p>
                      <KeyRound className="size-4 text-[#e88022]" />
                    </div>
                  </div>
                </Link>
                <Link
                  href={`/find-room/${listing.slug}`}
                  className="block border-t border-slate-200 px-6 py-3 text-sm font-semibold text-[#123b70] hover:text-[#b85e15]"
                >
                  Xem thông tin mẫu <ArrowRight className="ml-1 inline size-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="chu-tro"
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
      <PublicSiteFooter />
    </main>
  );
}
