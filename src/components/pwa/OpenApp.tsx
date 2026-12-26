"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { workspaceFallbackPath } from "@/lib/auth/workspace-routes";
import { useAuthStore } from "@/lib/stores";

/** Launch screen: signed-in people go to their dashboard, everybody else to the home page. */
export function OpenApp() {
  const router = useRouter();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!isHydrated) return;
    const workspaces = user?.dashboardCapabilities ?? [];
    const main = user?.primaryRole;
    // Somebody still looking for a room has an account but no workspace: home for them too.
    router.replace(
      workspaceFallbackPath(main && workspaces.includes(main) ? [main] : workspaces),
    );
  }, [isHydrated, router, user]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#123b70]">
      <Image src="/pwa/icon-512.png" alt="HeyRoom" width={192} height={192} priority />
    </main>
  );
}
