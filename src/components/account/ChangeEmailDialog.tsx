"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { PasswordInput } from "@/components/account/PasswordInput";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { confirmEmailChange, requestEmailChange } from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { parseApiError } from "@/lib/utils/api-error";
import { toast } from "@/lib/utils/toast";

/** Two steps: new address + password, then the code sent to that address. Ends signed out. */
export function ChangeEmailDialog({ email, onClose }: { email: string; onClose: () => void }) {
  const t = useTranslations("account.security");
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [step, setStep] = useState<"request" | "code">("request");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [wrongPassword, setWrongPassword] = useState(false);
  const [working, setWorking] = useState(false);

  const sendCode = async () => {
    const response = await requestEmailChange({
      new_email: newEmail.trim(),
      confirm_password: password,
    });
    setDevCode(response.data?.dev_code ?? null);
    setPassword("");
    setStep("code");
    toast.success(t("emailCodeSentToast"));
  };

  const confirm = async () => {
    await confirmEmailChange({ code: code.trim() });
    // Email identity changes: drop cached data before the account switch.
    queryClient.clear();
    clearAuth();
    toast.success(t("emailChangedToast"));
    router.replace(`/login?email=${encodeURIComponent(newEmail.trim())}`);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setWorking(true);
    try {
      await (step === "request" ? sendCode() : confirm());
    } catch (error) {
      if (parseApiError(error).codes.includes("INVALID_CREDENTIALS")) setWrongPassword(true);
      else
        toast.apiError(
          error,
          t(step === "request" ? "emailRequestFailed" : "emailCodeInvalid"),
        );
    } finally {
      setWorking(false);
    }
  };

  return (
    <FormDialog
      title={t("changeEmail")}
      description={
        step === "request" ? t("changeEmailHint") : t("codeSentTo", { email: newEmail.trim() })
      }
      onClose={onClose}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            className="rounded-md"
            onClick={() => {
              if (step === "request") return onClose();
              setStep("request");
              setCode("");
            }}
          >
            {t(step === "request" ? "cancel" : "back")}
          </Button>
          <Button
            type="submit"
            form="change-email"
            className="rounded-md bg-[#123b70] hover:bg-[#0d2f5b]"
            loading={working}
          >
            {t(step === "request" ? "sendCode" : "confirmEmailChange")}
          </Button>
        </>
      }
    >
      <form id="change-email" className="space-y-4" onSubmit={(event) => void submit(event)}>
        {step === "request" ? (
          <>
            <Input
              id="email-new"
              label={t("newEmailLabel")}
              type="email"
              autoComplete="off"
              className="h-11"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              required
            />
            {/* Without this, browsers put the current sign-in email into the "new email" box. */}
            <input type="email" autoComplete="username" value={email} readOnly hidden />
            <PasswordInput
              id="email-password"
              label={t("currentPasswordLabel")}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setWrongPassword(false);
              }}
              error={wrongPassword ? t("wrongPassword") : undefined}
              aria-invalid={wrongPassword}
              required
            />
          </>
        ) : (
          <>
            <Input
              id="email-code"
              label={t("emailCodeLabel")}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              className="h-11 text-base tracking-[0.3em]"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
            />
            {process.env.NODE_ENV === "development" && devCode ? (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {t("devCodePrefix")} <span className="font-mono font-semibold">{devCode}</span>
              </p>
            ) : null}
          </>
        )}
      </form>
    </FormDialog>
  );
}
