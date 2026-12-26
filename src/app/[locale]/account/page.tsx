"use client";

import { useEffect, useState } from "react";
import { Camera, Save, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { AccountShell } from "@/components/account/AccountShell";
import { AvatarCropDialog } from "@/components/account/AvatarCropDialog";
import { LegalStatusCard } from "@/components/account/LegalStatusCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import type { UserPublic } from "@/api/models/userPublic";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import {
  getAccountProfile,
  updateAccountProfile,
  type AccountProfile,
} from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { parseApiError } from "@/lib/utils/api-error";
import { Link, useRouter } from "@/i18n/navigation";

function validateProfilePhone(value: string, invalidMessage: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return /^(0\d{9}|\+84\d{9}|\+?[1-9]\d{9,14})$/.test(trimmed) ? null : invalidMessage;
}

export default function AccountPage() {
  const t = useTranslations("account.profile");
  const router = useRouter();
  const authUser = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const setAuth = useAuthStore((state) => state.setAuth);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent("/account")}`);
      return;
    }
    let active = true;
    void getAccountProfile()
      .then((response) => {
        const value = response.data;
        if (!value || !active) return;
        setProfile(value);
        setFirstName(value.first_name ?? "");
        setLastName(value.last_name ?? "");
        setUsername(value.username ?? "");
        setPhone(value.phone ?? "");
        setAddress(value.profile_address ?? "");
        setAuth(mapPublicUser(value as unknown as UserPublic));
      })
      .catch((error) => {
        toast.apiError(error, "Không tải được hồ sơ tài khoản.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [isAuthenticated, isHydrated, router, setAuth]);

  const reloadProfile = async () => {
    const response = await getAccountProfile();
    if (!response.data) throw new Error(t("profileReloadFailed"));
    setProfile(response.data);
    setAuth(mapPublicUser(response.data as unknown as UserPublic));
    return response.data;
  };

  const closeCrop = () => {
    if (cropSource) URL.revokeObjectURL(cropSource);
    setCropSource(null);
  };

  const chooseAvatar = (file: File | null) => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(file && URL.createObjectURL(file));
  };

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const localPhoneError = validateProfilePhone(phone, t("phoneInvalidFormat"));
    if (localPhoneError) {
      setPhoneError(localPhoneError);
      return;
    }
    setPhoneError(null);
    setSavingProfile(true);
    try {
      let avatarId = profile?.avatar_id ?? null;
      if (avatarFile) {
        const uploaded = await uploadMultipleFiles({
          files: [avatarFile],
          title: "Ảnh đại diện",
        });
        avatarId = uploaded.data?.[0]?.id ?? null;
        if (!avatarId) throw new Error(t("avatarUploadFailed"));
      }
      await updateAccountProfile({
        first_name: firstName.trim() || null,
        last_name: lastName.trim() || null,
        username: username.trim() || null,
        phone: phone.trim() || null,
        profile_address: address.trim() || null,
        ...(avatarFile ? { avatar_id: avatarId } : {}),
      });
      await reloadProfile();
      chooseAvatar(null);
      toast.success(t("profileSavedToast"));
    } catch (error) {
      const profileError = parseApiError(error);
      if (profileError.fieldErrors.phone) {
        setPhoneError(profileError.fieldErrors.phone.replace(/^phone:\s*/i, ""));
      }
      toast.apiError(error, "Không thể lưu hồ sơ.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <AccountShell>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{t("subtitle")}</p>

      <div className="mt-8 space-y-6">
        <LegalStatusCard enabled={isHydrated && isAuthenticated} />
        {loading ? (
          <div
            className="h-96 animate-pulse rounded-2xl bg-[#eee8de]"
            aria-label={t("loadingAriaLabel")}
          />
        ) : (
          <section
            aria-labelledby="personal-title"
            className="rounded-2xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 id="personal-title" className="text-lg font-semibold">
              {t("personalInfoTitle")}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t("personalInfoSubtitle")}</p>
            <form className="mt-6 space-y-5" onSubmit={(event) => void saveProfile(event)}>
              <div className="flex flex-wrap items-center gap-4">
                {avatarPreview || profile?.avatar_url ? (
                  <img
                    src={avatarPreview ?? profile?.avatar_url ?? ""}
                    alt={t("avatarAlt")}
                    className="size-20 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex size-20 items-center justify-center rounded-full bg-[#f2eee8] text-slate-500">
                    <UserRound className="size-8" />
                  </div>
                )}
                <div>
                  <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#123b70]">
                    <Camera className="mr-2 size-4" />
                    {t("changeAvatar")}
                    <input
                      className="sr-only"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        // Cleared so picking the same photo again reopens the crop dialog.
                        event.target.value = "";
                        if (file) setCropSource(URL.createObjectURL(file));
                      }}
                    />
                  </label>
                  <p className="mt-1 text-xs text-slate-500" aria-live="polite">
                    {avatarFile ? t("avatarPending") : t("avatarHint")}
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  className="h-11"
                  label={t("lastNameLabel")}
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  maxLength={100}
                />
                <Input
                  className="h-11"
                  label={t("firstNameLabel")}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  maxLength={100}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  className="h-11"
                  label={t("usernameLabel")}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  minLength={3}
                  maxLength={50}
                />
                <Input
                  className="h-11"
                  label={t("phoneLabel")}
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (phoneError) setPhoneError(null);
                  }}
                  onBlur={() =>
                    setPhoneError(validateProfilePhone(phone, t("phoneInvalidFormat")))
                  }
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  error={phoneError ?? undefined}
                  aria-invalid={Boolean(phoneError)}
                />
              </div>
              <Input
                className="h-11"
                label={t("addressLabel")}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                maxLength={1000}
                placeholder={t("addressPlaceholder")}
              />
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">
                  {t("emailLabel")}
                </p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm">
                  <span className="break-all">{profile?.email ?? authUser?.email ?? "—"}</span>
                  <Link
                    href="/account/security"
                    className="inline-flex min-h-9 items-center font-semibold text-[#123b70] underline-offset-4 hover:underline"
                  >
                    {t("changeEmailLink")}
                  </Link>
                </p>
              </div>
              <div className="flex justify-end border-t border-[#eee8de] pt-5">
                <Button
                  type="submit"
                  loading={savingProfile}
                  leftIcon={<Save className="size-4" />}
                  className="h-11 rounded-md bg-[#123b70] px-5 hover:bg-[#0d2f5b]"
                >
                  {t(savingProfile ? "saving" : "saveProfile")}
                </Button>
              </div>
            </form>
          </section>
        )}
      </div>
      {cropSource && (
        <AvatarCropDialog
          src={cropSource}
          onCancel={closeCrop}
          onDone={(file) => {
            chooseAvatar(file);
            closeCrop();
          }}
        />
      )}
    </AccountShell>
  );
}
