import type { Metadata } from "next";
import { OpenApp } from "@/components/pwa/OpenApp";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Where the installed app starts (manifest start_url). */
export default function OpenPage() {
  return <OpenApp />;
}
