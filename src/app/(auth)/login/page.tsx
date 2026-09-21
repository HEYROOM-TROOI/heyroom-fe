"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { BedDouble } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoginWeb } from "@/api/endpoints/authentication";
import { useAuthStore } from "@/lib/stores";
import { loginSchema, type LoginFormValues } from "@/lib/validations";
import type { User } from "@/lib/types";
import Link from "next/link";
export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const loginMutation = useLoginWeb();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync({
        data: {
          email: values.email,
          password: values.password,
        },
      });

      const loginData = response.data;

      if (!loginData?.user) {
        setError("root", { message: "Phản hồi đăng nhập không hợp lệ" });
        return;
      }

      const user: User = {
        id: loginData.user.id,
        email: loginData.user.email,
        fullName:
          [loginData.user.first_name, loginData.user.last_name].filter(Boolean).join(" ") ||
          loginData.user.username ||
          loginData.user.email,
        avatar: loginData.user.avatar_id ?? undefined,
        role: (loginData.user.roles[0] as User["role"]) || "staff",
        status: loginData.user.status as User["status"],
        permissions: loginData.user.permissions,
        createdAt: "",
        updatedAt: "",
      };

      setAuth(user);
      router.push("/dashboard");
    } catch {
      setError("root", { message: "Email hoặc mật khẩu không đúng" });
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left — Image Panel */}
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <img
          src="/thumnail.png"
          alt="HeyRoom Property Management"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="from-brand-600/80 via-brand-700/60 absolute inset-0 bg-gradient-to-br to-gray-900/70" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <BedDouble className="h-6 w-6 text-white" />
            </div>
            <span className="text-lg font-bold text-white">HeyRoom</span>
          </div>

          <div className="max-w-md">
            <h2 className="text-3xl leading-tight font-bold text-white">
              Hệ thống quản lý chung cư
            </h2>
            <p className="mt-3 text-base text-white/80">
              Giải pháp toàn diện cho quản lý tòa nhà, sự cố, hóa đơn và cư dân — tất cả trong
              một nền tảng.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-white/70">
            <span>© 2026 HeyRoom</span>
            <span>·</span>
            <span>Property Management Platform</span>
          </div>
        </div>
      </div>

      {/* Right — Form Panel */}
      <div className="flex w-full items-center justify-center bg-gray-50 px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="bg-brand-600 flex h-11 w-11 items-center justify-center rounded-xl">
              <BedDouble className="h-6 w-6 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">HeyRoom</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Đăng nhập</h1>
            <p className="mt-1.5 text-sm text-gray-500">
              Chào mừng trở lại! Vui lòng đăng nhập để tiếp tục.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm"
          >
            <div className="flex flex-col gap-5">
              <Input
                label="Email"
                type="email"
                placeholder="admin@heyroom.vn"
                error={errors.email?.message}
                {...register("email")}
              />
              <Input
                label="Mật khẩu"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register("password")}
              />

              {errors.root && (
                <div className="border-error-200 bg-error-50 rounded-lg border px-3 py-2.5">
                  <p className="text-error-700 text-sm">{errors.root.message}</p>
                </div>
              )}

              <Button type="submit" loading={isSubmitting} className="mt-1 w-full" size="lg">
                Đăng nhập
              </Button>
            </div>
          </form>
          <div className="mt-6 flex items-center justify-center gap-3 text-xs text-gray-400">
            <Link href="/privacy-policy">
              <span className="hover:text-gray-600">
                © 2026 HeyRoom. Chính sách và bảo mật.
              </span>
            </Link>
            <span>·</span>
            <Link href="/delete-account">
              <span className="hover:text-gray-600">Xóa tài khoản</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
