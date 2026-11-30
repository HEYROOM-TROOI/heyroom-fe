"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PublicSiteSettingsResponseData } from "@/api/models/publicSiteSettingsResponseData";

const SiteSettingsContext = createContext<PublicSiteSettingsResponseData>(null);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: PublicSiteSettingsResponseData;
  children: ReactNode;
}) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

/** Public site settings fetched by the root layout; null when BE is unreachable. */
export function useSiteSettings(): PublicSiteSettingsResponseData {
  return useContext(SiteSettingsContext);
}
