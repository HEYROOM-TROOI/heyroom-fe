"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** List of sections, sticky on desktop; the one being read is marked. */
export function TableOfContents({
  label,
  sections,
}: {
  label: string;
  sections: { id: string; title: string }[];
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label={label}>
      <p className="text-sm font-semibold text-[#152b43]">{label}</p>
      <ol className="mt-3 border-l border-[#e8e2d8]">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={activeId === id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l-2 py-2 pl-4 text-sm leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
                activeId === id
                  ? "border-[#b85e15] font-semibold text-[#123b70]"
                  : "border-transparent text-slate-600 hover:border-[#c7c1b7] hover:text-[#152b43]",
              )}
            >
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
