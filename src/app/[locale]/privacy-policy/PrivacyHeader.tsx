"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface HeaderProps {
  onMenuClick?: () => void;
  isMenuOpen?: boolean;
}

export function PrivacyHeader({ onMenuClick, isMenuOpen }: HeaderProps) {
  const t = useTranslations("public.privacy.header");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/95 shadow-md backdrop-blur-md" : "bg-white"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label={t("homeAria")}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
            <span className="text-sm font-bold">BK</span>
          </div>
          <span className="text-lg font-semibold text-blue-900">HeyRoom</span>
        </Link>

        {/* <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <Link
            href="/"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Trang chủ
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Giới thiệu
          </Link>
          <Link
            href="/services"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Dịch vụ
          </Link>
          <Link
            href="/contact"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Liên hệ
          </Link>
        </nav> */}

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="hidden rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus:ring-2 focus:ring-blue-700 focus:ring-offset-2 focus:outline-none md:inline-flex"
          >
            {t("startNow")}
          </Link>
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-blue-700 hover:bg-blue-50 md:hidden"
            aria-label={isMenuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-menu"
          className="border-t border-blue-100 bg-white px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              {t("home")}
            </Link>
            <Link
              href="/about"
              className="rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              {t("about")}
            </Link>
            <Link
              href="/services"
              className="rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              {t("services")}
            </Link>
            <Link
              href="/contact"
              className="rounded-lg px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              {t("contact")}
            </Link>
            <Link
              href="/get-started"
              className="mt-2 rounded-lg bg-blue-700 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-800"
            >
              {t("startNow")}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
