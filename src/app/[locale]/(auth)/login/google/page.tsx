"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { getProfile } from "@/api/endpoints/authentication";
import { useRouter } from "@/i18n/navigation";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import { noteGoodMoment } from "@/lib/pwa/install";
import { useAuthStore } from "@/lib/stores";

/** Google has said who this is and the backend has set the session; only the web app still has to learn it. */
export default function GoogleSignedInPage() {
  const t = useTranslations("auth.google");
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    const returnTo = safeReturnTo(new URLSearchParams(window.location.search).get("returnTo"));
    getProfile()
      .then((profile) => {
        if (!profile.data) throw new Error("no profile");
        setAuth(mapPublicUser(profile.data));
        noteGoodMoment();
        router.replace(returnTo ?? "/");
      })
      .catch(() => {
        const back = returnTo ? `&returnTo=${encodeURIComponent(returnTo)}` : "";
        router.replace(`/login?google=failed${back}`);
      });
  }, [router, setAuth]);

  return (
    <div role="status" className="flex flex-col items-center gap-5 py-10 text-center">
      <span className="size-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-[#123b70]" />
      <p className="text-base text-slate-700">{t("signingIn")}</p>
    </div>
  );
}
