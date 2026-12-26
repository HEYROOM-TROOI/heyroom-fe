import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Shared pieces of the sign-in, sign-up, password and account-closing pages. */

// 16px text keeps iPhones from zooming in when a box gets the focus.
export const AUTH_INPUT = "h-12 text-base";
export const AUTH_SUBMIT =
  "h-12 w-full rounded-md bg-[#123b70] text-base font-semibold hover:bg-[#0d2f5b] focus-visible:ring-[#123b70]";
export const AUTH_LINK =
  "font-semibold text-[#b85e15] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      {children ? (
        <p className="mt-2 text-base leading-relaxed text-slate-600">{children}</p>
      ) : null}
    </div>
  );
}

export function AuthNotice({
  tone = "error",
  children,
}: {
  tone?: "error" | "info" | "success";
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-sm leading-6",
        tone === "error" && "border-error-200 bg-error-50 text-error-700",
        tone === "info" && "border-amber-200 bg-amber-50 text-amber-900",
        tone === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      {children}
    </div>
  );
}

/** Six-digit code: digits only, so a pasted code with spaces or dashes still works. */
export function CodeInput({ onChange, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <Input
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      {...props}
      onChange={(event) => {
        event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "").slice(0, 6);
        onChange?.(event);
      }}
      className="h-14 text-center text-2xl font-semibold tracking-[0.4em]"
    />
  );
}
