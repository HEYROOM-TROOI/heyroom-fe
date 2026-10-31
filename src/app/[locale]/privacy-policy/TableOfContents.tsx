"use client";

import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";

interface Section {
  id: string;
  title: string;
}

interface TableOfContentsProps {
  sections: Section[];
  activeId: string;
  isMobileOpen: boolean;
  onToggle: () => void;
  onSelect: (id: string) => void;
}

export function TableOfContents({
  sections,
  activeId,
  isMobileOpen,
  onToggle,
  onSelect,
}: TableOfContentsProps) {
  const t = useTranslations("public.privacy.toc");
  const handleClick = (id: string) => {
    onSelect(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm md:hidden"
        aria-expanded={isMobileOpen}
        aria-controls="toc-accordion"
      >
        <span className="text-sm font-semibold text-slate-900">{t("toggle")}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
            isMobileOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <nav
        id="toc-accordion"
        className={`mt-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:mt-0 md:block md:rounded-2xl md:border-0 md:border-l-4 md:border-slate-200 md:bg-transparent md:p-0 md:shadow-none ${
          isMobileOpen ? "block" : "hidden"
        }`}
        aria-label={t("aria")}
      >
        <ul className="space-y-1 md:space-y-2" role="list">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick(section.id);
                }}
                className={`block rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
                  activeId === section.id
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
                aria-current={activeId === section.id ? "true" : undefined}
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
