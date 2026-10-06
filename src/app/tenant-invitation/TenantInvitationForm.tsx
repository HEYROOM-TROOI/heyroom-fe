"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { PublicSiteHeader } from "@/components/public-site/PublicSiteHeader";
import { PublicSiteFooter } from "@/components/public-site/PublicSiteFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { acceptTenantInvitation } from "@/lib/api/resident-domain";
import { useAuthStore } from "@/lib/stores/auth.store";

export function TenantInvitationForm({ token }: { token: string }) {
  const router = useRouter();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const returnTo = `/tenant-invitation?token=${encodeURIComponent(token)}`;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!consent || fullName.trim().length < 2) {
      setError("Nhập họ tên và xác nhận đồng ý để tiếp tục.");
      return;
    }
    setSaving(true);
    try {
      await acceptTenantInvitation({
        token,
        consent: true,
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        id_number: idNumber.trim() || null,
        date_of_birth: dateOfBirth || null,
        emergency_contact_name: emergencyName.trim() || null,
        emergency_contact_phone: emergencyPhone.trim() || null,
      });
      setCompleted(true);
      router.replace("/account?onboarding=pending");
    } catch (caught) {
      const status = axios.isAxiosError(caught) ? caught.response?.status : undefined;
      setError(
        status === 409
          ? "Liên kết đã hết hạn, đã dùng hoặc phòng đã thay đổi. Hãy liên hệ chủ trọ để nhận lời mời mới."
          : status === 403
            ? "Bạn cần đăng nhập bằng đúng email nhận lời mời này."
            : "Không thể hoàn tất hồ sơ. Kiểm tra thông tin và thử lại.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-slate-900">
      <PublicSiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <p className="text-sm font-semibold tracking-[0.16em] text-[#b85e15] uppercase">
          Hồ sơ thuê phòng
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Hoàn tất lời mời từ chủ trọ
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">
          Xác nhận thông tin để chủ trọ đối chiếu khi gặp trực tiếp. Việc này chưa phải ký hợp
          đồng và chưa mở quyền xem phòng thuê.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3" aria-label="Các bước bàn giao">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <CheckCircle2 className="size-5 text-[#b85e15]" />
            <p className="mt-2 text-sm font-medium">1. Nhận lời mời</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <FileCheck2 className="size-5 text-[#b85e15]" />
            <p className="mt-2 text-sm font-medium">2. Chủ trọ kiểm tra PDF ký giấy</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <ShieldCheck className="size-5 text-[#b85e15]" />
            <p className="mt-2 text-sm font-medium">3. Mở hồ sơ sau kích hoạt</p>
          </div>
        </div>
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Thông tin người thuê</CardTitle>
          </CardHeader>
          <CardContent>
            {!/^[A-Za-z0-9_-]{43}$/.test(token) ? (
              <p role="alert" className="text-sm text-red-700">
                Liên kết lời mời không hợp lệ. Hãy xin chủ trọ gửi lại.
              </p>
            ) : !isHydrated ? (
              <p role="status" className="text-sm text-slate-600">
                Đang kiểm tra phiên đăng nhập…
              </p>
            ) : !isAuthenticated ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Đăng nhập hoặc tạo tài khoản bằng chính email nhận lời mời.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() =>
                      router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`)
                    }
                  >
                    Đăng nhập
                  </Button>
                  <Link
                    href={`/register?returnTo=${encodeURIComponent(returnTo)}`}
                    className="inline-flex items-center rounded-md border border-slate-300 px-4 text-sm font-medium"
                  >
                    Tạo tài khoản
                  </Link>
                </div>
              </div>
            ) : completed ? (
              <p role="status" className="text-sm text-green-700">
                Đã liên kết hồ sơ. Chủ trọ sẽ hoàn tất hợp đồng ký giấy và kích hoạt quyền
                thuê.
              </p>
            ) : (
              <form onSubmit={(event) => void submit(event)} className="space-y-5">
                <p className="text-sm text-slate-600">
                  Bạn đang dùng tài khoản <strong>{user?.email}</strong>. Chỉ email được mời
                  mới nhận lời mời này.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Họ tên đầy đủ *"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      maxLength={200}
                      required
                      autoComplete="name"
                    />
                  </div>
                  <Input
                    label="Số điện thoại"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    maxLength={25}
                    autoComplete="tel"
                  />
                  <Input
                    label="CCCD / hộ chiếu"
                    value={idNumber}
                    onChange={(event) => setIdNumber(event.target.value)}
                    maxLength={50}
                  />
                  <Input
                    label="Ngày sinh"
                    type="date"
                    value={dateOfBirth}
                    onChange={(event) => setDateOfBirth(event.target.value)}
                  />
                  <Input
                    label="Liên hệ khẩn cấp"
                    value={emergencyName}
                    onChange={(event) => setEmergencyName(event.target.value)}
                    maxLength={200}
                  />
                  <Input
                    label="SĐT liên hệ khẩn cấp"
                    value={emergencyPhone}
                    onChange={(event) => setEmergencyPhone(event.target.value)}
                    maxLength={25}
                  />
                </div>
                <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 size-4"
                  />
                  <span>
                    Tôi đồng ý cung cấp thông tin hồ sơ này cho chủ trọ và HeyRoom để đối
                    chiếu, quản lý việc thuê phòng. Thông tin chỉ được chia sẻ theo phạm vi khu
                    nhà liên kết.
                  </span>
                </label>
                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}
                <Button type="submit" loading={saving} disabled={!consent || saving}>
                  Hoàn tất hồ sơ
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
