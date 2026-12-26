"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Password box with a show/hide button. */
export function PasswordInput(props: React.ComponentProps<typeof Input>) {
  const t = useTranslations("account.security");
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      className={cn("h-11 pr-11", props.className)}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          className="-mr-2 flex size-9 items-center justify-center rounded-md text-slate-500 hover:text-[#123b70] focus-visible:outline-2 focus-visible:outline-[#123b70]"
        >
          <Icon className="size-4" aria-hidden />
        </button>
      }
    />
  );
}
