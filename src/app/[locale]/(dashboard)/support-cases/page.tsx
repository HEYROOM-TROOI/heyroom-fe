"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/** The old support placeholders now live in Messages (HeyRoom support conversations). */
export default function SupportRedirect() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    router.replace(pathname.replace(/support-(chat|cases)$/, "messages"));
  }, [pathname, router]);
  return null;
}
