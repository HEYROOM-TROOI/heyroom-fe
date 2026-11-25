"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ArrowUpRight, ChevronDown, Layers } from "lucide-react";
import { useTranslations } from "next-intl";
import { BLOG_TOPICS, topicHref } from "@/components/blog/blog-topics";
import { Link, usePathname } from "@/i18n/navigation";

export function BlogHeaderMenu({
  label,
  mobile = false,
  onNavigate,
}: {
  label: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const t = useTranslations("public.blog");
  const pathname = usePathname();
  const active = pathname === "/blog" || pathname.startsWith("/blog/");
  const itemClass =
    "group grid grid-cols-[2.25rem_minmax(0,1fr)_1rem] items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-[#123b70] data-highlighted:bg-[#edf3fb] data-highlighted:outline-none";

  const items = BLOG_TOPICS.map(({ key, icon }) => ({
    key,
    href: topicHref(key),
    title: key ? t(`category.${key}`) : t("headerMenu.all"),
    description: t(`headerMenu.${key || "overview"}`),
    Icon: key ? icon : Layers,
  }));

  if (mobile) {
    return (
      <details className="group/blog-menu">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123b70] [&::-webkit-details-marker]:hidden">
          {label}
          <ChevronDown aria-hidden="true" className="size-4 group-open/blog-menu:rotate-180" />
        </summary>
        <div className="ml-3 border-l border-[#e8e2d8] pl-2">
          {items.map(({ key, href, title, Icon }) => (
            <Link
              key={key}
              href={href}
              onClick={onNavigate}
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-[#123b70] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123b70]"
            >
              <Icon className="size-4" aria-hidden="true" /> {title}
            </Link>
          ))}
        </div>
      </details>
    );
  }

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        className={`group inline-flex min-h-11 items-center gap-1.5 rounded-sm transition hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70] data-[state=open]:text-[#123b70] ${active ? "text-[#123b70] underline underline-offset-8" : ""}`}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-slate-500 transition-transform group-data-[state=open]:rotate-180"
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="center"
          sideOffset={12}
          collisionPadding={16}
          className="z-[70] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-0.5 rounded-xl border border-[#e8e2d8] bg-[#fffefa] p-1.5 shadow-lg"
        >
          {items.map(({ key, href, title, description, Icon }) => (
            <DropdownMenu.Item asChild key={key} textValue={title}>
              <Link href={href} className={itemClass}>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#edf3fb] text-[#123b70]">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#123b70]">{title}</span>
                  <span className="mt-0.5 block text-xs leading-4 text-slate-600">
                    {description}
                  </span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
