"use client";

import { usePathname } from "@/i18n/navigation";

/**
 * The line on the photo. Only its own corner is shaded, and the shade grows when the cookie notice takes that
 * corner and the words move up. Somebody closing their account is not told what HeyRoom is good at.
 */
export function AuthPanelText({ title, note }: { title: string[]; note: string }) {
  if (usePathname() === "/delete-account") return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-[linear-gradient(33deg,#082345f0_6%,#082345a8_28%,#0823452e_47%,transparent_58%)] px-11 pb-12 [body:has([data-cookie-notice])_&]:bg-[linear-gradient(42deg,#082345f0_12%,#082345b3_36%,#0823452e_56%,transparent_68%)] [body:has([data-cookie-notice])_&]:pb-60">
      <p className="text-4xl leading-[1.16] font-semibold tracking-[-0.035em] xl:text-[2.75rem]">
        {title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <p className="mt-4 text-[1.0625rem] leading-relaxed text-white/85">{note}</p>
    </div>
  );
}
