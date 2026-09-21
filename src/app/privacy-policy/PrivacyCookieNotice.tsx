"use client";

import { useState } from "react";
import { Cookie, X } from "lucide-react";

function getInitialVisible() {
  if (typeof window === "undefined") return false;
  const dismissed = localStorage.getItem("privacy-cookie-dismissed");
  return !dismissed;
}

export function PrivacyCookieNotice() {
  const [visible, setVisible] = useState(getInitialVisible);

  const dismiss = () => {
    localStorage.setItem("privacy-cookie-dismissed", "true");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-2xl rounded-2xl border border-blue-100 bg-white p-4 shadow-lg sm:right-6 sm:bottom-6 sm:left-6"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-50">
          <Cookie className="h-5 w-5 text-blue-700" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-900">Chúng tôi sử dụng cookie</p>
          <p className="mt-1 text-sm text-slate-600">
            Chúng tôi sử dụng cookie và các công nghệ tương tự để cải thiện trải nghiệm của
            bạn. Tìm hiểu thêm trong{" "}
            <a
              href="/cookie-policy"
              className="font-medium text-blue-700 underline hover:text-blue-800"
            >
              Chính sách cookie
            </a>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 focus:outline-none"
            >
              Đồng ý
            </button>
            <a
              href="/cookie-policy"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Chính sách cookie
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Đóng thông báo cookie"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
