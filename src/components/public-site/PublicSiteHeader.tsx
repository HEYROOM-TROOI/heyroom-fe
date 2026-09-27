"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/lib/stores";

const links = [
  { href: "/find-room", label: "Tìm trọ" },
  { href: "/#dich-vu", label: "Dịch vụ" },
  { href: "/blog", label: "Cẩm nang" },
  { href: "/#gioi-thieu", label: "Về HeyRoom" },
];

export function PublicSiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <header className="relative z-30 border-b border-[#e8e2d8] bg-[#fbfaf7]/95 backdrop-blur-sm">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10"
      >
        <Link href="/" aria-label="HeyRoom - Trang chủ" className="shrink-0">
          <Image
            src="/ThumnailSeo.png"
            alt="HeyRoom"
            width={728}
            height={355}
            priority
            className="h-auto w-32 sm:w-36"
          />
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-slate-700 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-[#b85e15]">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            className="px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-[#b85e15]"
          >
            {isAuthenticated ? "Không gian của bạn" : "Đăng nhập"}
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#123b70] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            Dành cho chủ trọ
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-11 items-center justify-center rounded-full border border-slate-300 text-slate-800 md:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="public-mobile-menu"
          className="absolute inset-x-0 top-full border-b border-[#e8e2d8] bg-[#fbfaf7] px-5 py-4 shadow-lg md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-white"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/login"}
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-slate-300 px-3 py-3 text-center text-sm font-semibold"
              >
                {isAuthenticated ? "Không gian của bạn" : "Đăng nhập"}
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-[#123b70] px-3 py-3 text-center text-sm font-semibold text-white"
              >
                Dành cho chủ trọ
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
