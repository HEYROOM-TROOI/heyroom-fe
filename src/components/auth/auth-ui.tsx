import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Shared pieces of the sign-in, sign-up, password and account-closing pages. */

// 16px text keeps iPhones from zooming in when a box gets the focus.
export const AUTH_INPUT = "h-12 border-slate-300 px-3.5 text-base";
export const AUTH_SUBMIT =
  "h-12 w-full rounded-md bg-[#123b70] text-base font-semibold hover:bg-[#0d2f5b] focus-visible:ring-[#123b70]";
export const AUTH_LINK =
  "font-semibold text-[#b85e15] underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[1.875rem] leading-[1.15] font-semibold tracking-[-0.035em] text-slate-900 lg:text-4xl">
        {title}
      </h1>
      {children ? (
        <p className="mt-2.5 text-base leading-relaxed text-slate-600">{children}</p>
      ) : null}
    </div>
  );
}

export function AuthNotice({
  tone = "error",
  children,
}: {
  tone?: "error" | "warning" | "info" | "success";
  children: ReactNode;
}) {
  return (
    <div
      // A warning is there from the start, so there is nothing to announce.
      role={tone === "error" ? "alert" : tone === "warning" ? undefined : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-sm leading-6",
        (tone === "error" || tone === "warning") &&
          "border-error-200 bg-error-50 text-error-700",
        tone === "info" && "border-amber-200 bg-amber-50 text-amber-900",
        tone === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      {children}
    </div>
  );
}

/** Small print: under the form on a phone, at the foot of the page on a computer. */
export function AuthFootnote({ children }: { children: ReactNode }) {
  return <div className="mt-6 text-sm leading-6 text-slate-500 lg:order-2">{children}</div>;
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
      className="h-14 border-slate-300 text-center text-2xl font-semibold tracking-[0.4em]"
    />
  );
}
