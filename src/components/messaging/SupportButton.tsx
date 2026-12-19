"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { LifeBuoy } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { messagesHref } from "./messages-href";
import { SupportDialog } from "./SupportDialog";

/** Header entry for "Báo lỗi" / "Chat với HeyRoom": opens a support conversation, then the inbox. */
export function SupportButton() {
  const t = useTranslations("messaging.entry");
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${t("reportBug")} · ${t("chatWithHeyRoom")}`}
        title={`${t("reportBug")} · ${t("chatWithHeyRoom")}`}
        className="inline-flex size-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        <LifeBuoy className="size-5" aria-hidden />
      </button>
      <SupportDialog
        open={open}
        onOpenChange={setOpen}
        onOpened={(id) => router.push(messagesHref(user, id))}
      />
    </>
  );
}
