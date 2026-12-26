"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { changePassword } from "@/api/endpoints/authentication";
import { PasswordInput } from "@/components/account/PasswordInput";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { parseApiError } from "@/lib/utils/api-error";
import { toast } from "@/lib/utils/toast";

export function ChangePasswordDialog({
  email,
  onClose,
}: {
  email: string;
  onClose: () => void;
}) {
  const t = useTranslations("account.security");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [wrongPassword, setWrongPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setMismatch(true);
      return;
    }
    setSaving(true);
    try {
      await changePassword({ old_password: oldPassword, new_password: newPassword });
      toast.success(t("passwordChangedToast"));
      onClose();
    } catch (error) {
      if (parseApiError(error).codes.includes("INVALID_CREDENTIALS")) setWrongPassword(true);
      else toast.apiError(error, t("passwordChangeFailed"));
      setSaving(false);
    }
  };

  return (
    <FormDialog
      title={t("changePassword")}
      description={t("passwordRule")}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="outline" className="rounded-md" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            form="change-password"
            className="rounded-md bg-[#123b70] hover:bg-[#0d2f5b]"
            loading={saving}
          >
            {t("changePassword")}
          </Button>
        </>
      }
    >
      <form
        id="change-password"
        className="space-y-4"
        onSubmit={(event) => void submit(event)}
      >
        {/* Tells password managers which account this is. */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <PasswordInput
          id="password-current"
          label={t("currentPasswordLabel")}
          autoComplete="current-password"
          value={oldPassword}
          onChange={(event) => {
            setOldPassword(event.target.value);
            setWrongPassword(false);
          }}
          error={wrongPassword ? t("wrongPassword") : undefined}
          aria-invalid={wrongPassword}
          required
        />
        <PasswordInput
          id="password-new"
          label={t("newPasswordLabel")}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          value={newPassword}
          onChange={(event) => {
            setNewPassword(event.target.value);
            setMismatch(false);
          }}
          required
        />
        <PasswordInput
          id="password-confirm"
          label={t("confirmNewPasswordLabel")}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setMismatch(false);
          }}
          error={mismatch ? t("passwordMismatch") : undefined}
          aria-invalid={mismatch}
          required
        />
      </form>
    </FormDialog>
  );
}
