"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";
import { useRumiGuide } from "@/components/guide/rumi-guide-store";
import { readInvite, useInstallSheet, useInstallWay, writeInvite } from "@/lib/pwa/install";
import { isQuietPage, shouldInvite } from "@/lib/pwa/install-rules";
import { InstallSheet } from "./InstallSheet";

/** Let the page settle before inviting. */
const INVITE_DELAY_MS = 2500;

/** Registers the offline page and invites people on phones to install HeyRoom, once they know what it is. */
export function PwaSetup() {
  const pathname = usePathname();
  const way = useInstallWay();
  const setOpen = useInstallSheet((state) => state.setOpen);

  useEffect(() => {
    // Not available in private windows of some browsers; the site works the same without it.
    navigator.serviceWorker?.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    if (isQuietPage(pathname)) return;
    const state = readInvite();
    writeInvite({ ...state, views: state.views + 1 });
  }, [pathname]);

  useEffect(() => {
    if (!way || isQuietPage(pathname)) return;
    const timer = setTimeout(() => {
      if (!shouldInvite(readInvite(), Date.now())) return;
      // One thing at a time: a dialog, the cookie notice, a lost connection or Rumi's guide goes first, and the next page tries again.
      const busy =
        useRumiGuide.getState().run ||
        document.querySelector("[role=dialog], [role=alertdialog], [data-holds-invite]");
      if (!busy) setOpen(true);
    }, INVITE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pathname, setOpen, way]);

  return way ? <InstallSheet way={way} /> : null;
}
