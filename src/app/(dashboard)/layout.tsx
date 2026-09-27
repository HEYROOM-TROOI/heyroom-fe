"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { getProfile } from "@/api/endpoints/authentication";
import { mapPublicUser } from "@/lib/auth/user-mapper";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const sessionChecked = useRef(false);
  const [sessionState, setSessionState] = useState<
    "checking" | "authenticated" | "unauthenticated"
  >("checking");

  useEffect(() => {
    if (!isHydrated || sessionChecked.current) return;
    sessionChecked.current = true;
    void getProfile()
      .then((response) => {
        if (!response.data) throw new Error("Profile response is empty");
        setAuth(mapPublicUser(response.data));
        setSessionState("authenticated");
      })
      .catch(() => {
        clearAuth();
        setSessionState("unauthenticated");
        router.replace("/login");
      });
  }, [clearAuth, isHydrated, router, setAuth]);

  if (!isHydrated || sessionState === "checking") return null;
  if (sessionState === "unauthenticated" || !isAuthenticated || !user) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar />
      <div className="flex h-full w-full flex-col overflow-hidden">
        <Header />
        <main
          className="h-full flex-1 overflow-y-auto p-4 md:p-6"
          style={{ background: "var(--canvas)" }}
        >
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
