"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Camera,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { changePassword } from "@/api/endpoints/authentication";
import { uploadMultipleFiles } from "@/api/endpoints/files";
import type { UserPublic } from "@/api/models/userPublic";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import {
  confirmEmailChange,
  getAccountProfile,
  requestEmailChange,
  updateAccountProfile,
  type AccountProfile,
} from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { parseApiError } from "@/lib/utils/api-error";

function validateProfilePhone(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return /^(0\d{9}|\+84\d{9}|\+?[1-9]\d{9,14})$/.test(trimmed)
    ? null
    : "Số điện thoại không đúng định dạng, ví dụ 0901234567 hoặc +84901234567.";
}

export default function AccountPage() {
  const router = useRouter();
  const avatarInput = useRef<HTMLInputElement>(null);
  const authUser = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [emailRequested, setEmailRequested] = useState(false);
  const [requestingEmail, setRequestingEmail] = useState(false);
  const [confirmingEmail, setConfirmingEmail] = useState(false);
  const canManageOwnerWorkspace = authUser?.dashboardCapabilities?.includes("owner") ?? false;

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
    if (!response.data) throw new Error("Không tải lại được hồ sơ sau khi lưu.");
    setProfile(response.data);
    setAuth(mapPublicUser(response.data as unknown as UserPublic));
    return response.data;
  };

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const localPhoneError = validateProfilePhone(phone);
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
        if (!avatarId) throw new Error("Tải ảnh đại diện thất bại.");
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
      setAvatarFile(null);
      if (avatarInput.current) avatarInput.current.value = "";
      toast.success("Đã lưu hồ sơ của bạn.");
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

  const savePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu xác nhận chưa khớp.");
      return;
    }
    setChangingPassword(true);
    try {
      await changePassword({ old_password: oldPassword, new_password: newPassword });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Đã đổi mật khẩu.");
    } catch (error) {
      toast.apiError(error, "Không thể đổi mật khẩu.");
    } finally {
      setChangingPassword(false);
    }
  };

  const sendEmailCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRequestingEmail(true);
    try {
      const response = await requestEmailChange({
        new_email: newEmail.trim(),
        confirm_password: emailPassword,
      });
      setEmailRequested(true);
      if (response.data?.dev_code) setEmailCode(response.data.dev_code);
      toast.success("Đã gửi mã xác nhận tới email mới.");
    } catch (error) {
      toast.apiError(error, "Không thể yêu cầu đổi email.");
    } finally {
      setRequestingEmail(false);
    }
  };

  const confirmEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmingEmail(true);
    try {
      await confirmEmailChange({ code: emailCode.trim() });
      clearAuth();
      toast.success("Đã đổi email. Đăng nhập lại bằng email mới.");
      router.replace(`/login?email=${encodeURIComponent(newEmail.trim())}`);
    } catch (error) {
      toast.apiError(error, "Mã xác nhận không hợp lệ hoặc đã hết hạn.");
    } finally {
      setConfirmingEmail(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-slate-900">
      <PublicSiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
        >
          <ArrowLeft className="size-4" />
          Về trang chủ
        </Link>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[.18em] text-[#a44e13]">
              TÀI KHOẢN HEYROOM
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Hồ sơ của bạn
            </h1>
            <p className="mt-3 max-w-2xl leading-6 text-slate-600">
              Bạn có thể bổ sung thông tin dần. Địa chỉ và thông tin thuê chỉ cần cung cấp khi
              sử dụng chức năng tương ứng.
            </p>
          </div>
          {!canManageOwnerWorkspace && (
            <Link href="/owner-application">
              <Button variant="outline">
                <Building2 className="mr-2 size-4" />
                Đăng ký quản lý nhà trọ
              </Button>
            </Link>
          )}
        </div>

        {loading ? (
          <div
            className="mt-8 h-72 animate-pulse rounded-3xl bg-[#eee8de]"
            aria-label="Đang tải hồ sơ"
          />
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_.8fr]">
            <div className="space-y-5">
              <section className="rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3">
                  <UserRound className="size-5 text-[#a44e13]" />
                  <div>
                    <h2 className="text-lg font-semibold">Thông tin cá nhân</h2>
                    <p className="text-sm text-slate-500">
                      Các mục không bắt buộc có thể để trống.
                    </p>
                  </div>
                </div>
                <form className="mt-6 space-y-5" onSubmit={(event) => void saveProfile(event)}>
                  <div className="flex flex-wrap items-center gap-4">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt="Ảnh đại diện"
                        className="size-16 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex size-16 items-center justify-center rounded-full bg-[#f2eee8] text-slate-500">
                        <UserRound className="size-7" />
                      </div>
                    )}
                    <div>
                      <label className="inline-flex cursor-pointer items-center rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                        <Camera className="mr-2 size-4" />
                        {avatarFile ? avatarFile.name : "Đổi ảnh đại diện"}
                        <input
                          ref={avatarInput}
                          className="sr-only"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
                        />
                      </label>
                      <p className="mt-1 text-xs text-slate-500">
                        JPG, PNG hoặc WEBP. Tối đa 10 MB.
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Họ"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      maxLength={100}
                    />
                    <Input
                      label="Tên"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      maxLength={100}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Tên tài khoản"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      minLength={3}
                      maxLength={50}
                    />
                    <Input
                      label="Số điện thoại"
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        if (phoneError) setPhoneError(null);
                      }}
                      onBlur={() => setPhoneError(validateProfilePhone(phone))}
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={20}
                      error={phoneError ?? undefined}
                      aria-invalid={Boolean(phoneError)}
                    />
                  </div>
                  <Input
                    label="Địa chỉ liên hệ"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    maxLength={1000}
                    placeholder="Không bắt buộc"
                  />
                  <div className="rounded-xl bg-slate-50 p-4 text-sm">
                    <span className="font-medium text-slate-700">Email hiện tại</span>
                    <p className="mt-1 text-slate-600">
                      {profile?.email ?? authUser?.email ?? "—"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Để đổi email, dùng quy trình xác nhận riêng bên dưới.
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={savingProfile}>
                      {savingProfile ? (
                        "Đang lưu…"
                      ) : (
                        <>
                          <Save className="mr-2 size-4" />
                          Lưu thông tin
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </section>

              <section className="rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3">
                  <Mail className="size-5 text-[#123b70]" />
                  <div>
                    <h2 className="text-lg font-semibold">Đổi email đăng nhập</h2>
                    <p className="text-sm text-slate-500">
                      Xác nhận bằng mật khẩu hiện tại và mã gửi đến email mới.
                    </p>
                  </div>
                </div>
                {!emailRequested ? (
                  <form
                    className="mt-6 grid gap-4 sm:grid-cols-2"
                    onSubmit={(event) => void sendEmailCode(event)}
                  >
                    <Input
                      label="Email mới"
                      type="email"
                      value={newEmail}
                      onChange={(event) => setNewEmail(event.target.value)}
                      required
                    />
                    <Input
                      label="Mật khẩu hiện tại"
                      type="password"
                      value={emailPassword}
                      onChange={(event) => setEmailPassword(event.target.value)}
                      required
                    />
                    <div className="flex justify-end sm:col-span-2">
                      <Button type="submit" disabled={requestingEmail}>
                        {requestingEmail ? "Đang gửi mã…" : "Gửi mã xác nhận"}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <form
                    className="mt-6 space-y-4"
                    onSubmit={(event) => void confirmEmail(event)}
                  >
                    <p className="text-sm text-slate-600">
                      Nhập mã xác nhận gửi tới <strong>{newEmail}</strong>.
                    </p>
                    <Input
                      label="Mã xác nhận 6 chữ số"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={emailCode}
                      onChange={(event) => setEmailCode(event.target.value)}
                      required
                    />
                    {process.env.NODE_ENV === "development" && emailCode && (
                      <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                        Mã kiểm thử local:{" "}
                        <span className="font-mono font-semibold">{emailCode}</span>
                      </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setEmailRequested(false);
                          setEmailCode("");
                        }}
                      >
                        Quay lại
                      </Button>
                      <Button type="submit" disabled={confirmingEmail}>
                        {confirmingEmail ? "Đang xác nhận…" : "Xác nhận đổi email"}
                      </Button>
                    </div>
                  </form>
                )}
              </section>
            </div>

            <aside className="space-y-5">
              <section className="rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <KeyRound className="size-5 text-[#a44e13]" />
                  <h2 className="text-lg font-semibold">Bảo mật</h2>
                </div>
                <form
                  className="mt-5 space-y-4"
                  onSubmit={(event) => void savePassword(event)}
                >
                  <Input
                    label="Mật khẩu hiện tại"
                    type="password"
                    autoComplete="current-password"
                    value={oldPassword}
                    onChange={(event) => setOldPassword(event.target.value)}
                    required
                  />
                  <Input
                    label="Mật khẩu mới"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                  />
                  <Input
                    label="Nhập lại mật khẩu mới"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                  />
                  <Button type="submit" className="w-full" disabled={changingPassword}>
                    {changingPassword ? "Đang cập nhật…" : "Đổi mật khẩu"}
                  </Button>
                </form>
              </section>
              <section className="rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="size-5 text-[#123b70]" />
                  <h2 className="text-lg font-semibold">Hồ sơ thuê trọ</h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  CCCD và giấy tờ chỉ cần cung cấp khi bạn gửi hồ sơ thuê cụ thể. Không cần
                  điền để xem tin trọ.
                </p>
                <Link
                  href="/account/contracts"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:text-[#a44e13]"
                >
                  <FileText className="size-4" />
                  Xem hợp đồng của tôi
                </Link>
              </section>
              {canManageOwnerWorkspace && (
                <section className="rounded-3xl border border-[#e8e2d8] bg-white p-6 shadow-sm sm:p-7">
                  <div className="flex items-center gap-3">
                    <MapPin className="size-5 text-[#a44e13]" />
                    <h2 className="text-lg font-semibold">Quản lý nhà trọ</h2>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Tài khoản đã được cấp quyền chủ trọ.
                  </p>
                  <Link href="/dashboard/owner" className="mt-4 inline-flex">
                    <Button variant="outline">Mở dashboard</Button>
                  </Link>
                </section>
              )}
            </aside>
          </div>
        )}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
