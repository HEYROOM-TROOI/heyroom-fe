import Image from "next/image";
import Link from "next/link";

export function PublicSiteFooter() {
  return (
    <footer className="border-t border-[#e8e2d8] bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" aria-label="HeyRoom - Trang chủ">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-32"
            />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
            Tìm nơi ở phù hợp và kết nối hành trình thuê với công cụ quản lý dành cho chủ trọ.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Khám phá</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
            <Link className="hover:text-[#b85e15]" href="/find-room">
              Tìm trọ
            </Link>
            <Link className="hover:text-[#b85e15]" href="/blog">
              Cẩm nang thuê trọ
            </Link>
            <Link className="hover:text-[#b85e15]" href="/#dich-vu">
              Dịch vụ HeyRoom
            </Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Tài khoản</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
            <Link className="hover:text-[#b85e15]" href="/register">
              Dành cho chủ trọ
            </Link>
            <Link className="hover:text-[#b85e15]" href="/login">
              Đăng nhập
            </Link>
            <Link className="hover:text-[#b85e15]" href="/privacy-policy">
              Chính sách bảo mật
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[#e8e2d8] px-5 py-4 text-center text-xs text-slate-500">
        © 2026 HeyRoom · Nền tảng tìm trọ và quản lý nhà cho thuê.
      </div>
    </footer>
  );
}
