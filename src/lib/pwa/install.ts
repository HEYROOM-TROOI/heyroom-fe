"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { INSTALL_CHANGED as CHANGED } from "./capture-script";
import {
  FRESH,
  PAGES_BEFORE_INVITE,
  installWay,
  type InstallWay,
  type InviteState,
} from "./install-rules";

interface InstallDialogEvent extends Event {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
}
declare global {
  interface Window {
    __heyroomInstall?: InstallDialogEvent | null;
  }
}

const KEY = "heyroom.install-invite.v1";

/** Opened from the installed icon rather than in a browser tab. */
export function isInstalledApp(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
};
const currentWay = (): InstallWay | null =>
  isInstalledApp()
    ? null
    : installWay(
        navigator.userAgent,
        navigator.maxTouchPoints,
        Boolean(window.__heyroomInstall),
      );

/** How HeyRoom can be installed here; null when it cannot, is installed, or this is a computer. */
export const useInstallWay = (): InstallWay | null =>
  useSyncExternalStore(subscribe, currentWay, () => null);

/** Shows the browser's own dialog. It works once; Chrome sends a new event if the person declines. */
export async function showInstallDialog(): Promise<boolean> {
  const event = window.__heyroomInstall;
  if (!event) return false;
  window.__heyroomInstall = null;
  window.dispatchEvent(new Event(CHANGED));
  try {
    return (await event.prompt()).outcome === "accepted";
  } catch {
    return false;
  }
}

export function readInvite(): InviteState {
  try {
    return { ...FRESH, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as object) };
  } catch {
    return FRESH;
  }
}

export function writeInvite(state: InviteState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: the invitation never reaches its page count, so it stays away.
  }
}

/**
 * Something that shows HeyRoom is useful to this person (signed in, saved a room, sent a message): the next
 * page may invite without waiting for more pages.
 */
export function noteGoodMoment(): void {
  const state = readInvite();
  if (state.views < PAGES_BEFORE_INVITE) {
    writeInvite({ ...state, views: PAGES_BEFORE_INVITE - 1 });
  }
}

/** The install sheet, opened by the invitation or from a menu. */
export const useInstallSheet = create<{ open: boolean; setOpen: (open: boolean) => void }>(
  (set) => ({ open: false, setOpen: (open) => set({ open }) }),
);
