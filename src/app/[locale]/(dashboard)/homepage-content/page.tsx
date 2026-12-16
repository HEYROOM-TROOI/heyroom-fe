"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { BannersPanel } from "./_components/BannersPanel";
import { FooterPanel } from "./_components/FooterPanel";
import { HeroPanel } from "./_components/HeroPanel";
import { VouchersPanel } from "./_components/VouchersPanel";

const PANELS = {
  banners: BannersPanel,
  vouchers: VouchersPanel,
  hero: HeroPanel,
  footer: FooterPanel,
} as const;
type Tab = keyof typeof PANELS;
const TABS = Object.keys(PANELS) as Tab[];

/** Admin: everything on the public homepage that is content rather than code. */
export default function HomepageContentPage() {
  const t = useTranslations("promotions");
  const router = useRouter();
  const pathname = usePathname();
  const param = useSearchParams().get("tab") as Tab | null;
  const active = param && TABS.includes(param) ? param : "banners";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <Tabs
        value={active}
        onValueChange={(tab) => router.replace(`${pathname}?tab=${tab}`, { scroll: false })}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="overflow-x-auto">
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab} className="whitespace-nowrap">
                {t(`tabs.${tab}`)}
              </TabsTrigger>
            ))}
          </TabsList>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] hover:underline"
          >
            {t("openHome")} <ExternalLink className="size-4" aria-hidden />
          </Link>
        </div>
        {TABS.map((tab) => {
          const Panel = PANELS[tab];
          return (
            <TabsContent key={tab} value={tab} className="mt-5">
              <Panel />
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
