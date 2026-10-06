"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLoginWeb } from "@/api/endpoints/authentication";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/lib/stores";
import { loginSchema, type LoginFormValues } from "@/lib/validations";
import { mapPublicUser } from "@/lib/auth/user-mapper";
import { getProfile } from "@/api/endpoints/authentication";
import { safeReturnTo } from "@/lib/auth/safe-return-to";

function RegisterLink() {
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"));
  return (
    <Link
      href={returnTo ? `/register?returnTo=${encodeURIComponent(returnTo)}` : "/register"}
      className="font-semibold text-[#b85e15] hover:underline"
    >
      Đăng ký
    </Link>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const loginMutation = useLoginWeb();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });
  const onSubmit = async (values: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync({ data: values });
      const loginData = response.data;
      if (!loginData?.user)
        return setError("root", { message: "Phản hồi đăng nhập không hợp lệ" });
      setAuth(mapPublicUser(loginData.user));
      try {
        const profile = await getProfile();
        if (profile.data) setAuth(mapPublicUser(profile.data));
      } catch {
        // The successful login session remains usable if profile enrichment is temporarily unavailable.
      }
      const returnTo = safeReturnTo(
        new URLSearchParams(window.location.search).get("returnTo"),
      );
      router.replace(returnTo ?? "/");
    } catch {
      setError("root", { message: "Email hoặc mật khẩu không đúng" });
    }
  };
  return (
    <main className="grid min-h-screen bg-[#f7f4ed] lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden overflow-hidden bg-[#123b70] lg:block">
        <Image
          src="/thumnail.png"
          alt="Khu nhà HeyRoom"
          fill
          priority
          sizes="55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(8,35,69,0.9),rgba(18,59,112,0.44),rgba(18,59,112,0.15))]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="w-fit">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-40 brightness-0 invert"
            />
          </Link>
          <div className="max-w-md">
            <ShieldCheck className="size-7 text-[#f6a12d]" />
            <h2 className="mt-7 text-4xl leading-tight font-semibold tracking-[-0.04em]">
              Mọi việc vận hành, trong tầm tay bạn.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/80">
              Quản lý nhà cho thuê theo một dòng công việc rõ ràng, tin cậy và đầy đủ ngữ cảnh.
            </p>
          </div>
          <p className="text-sm text-white/70">© 2026 HeyRoom · Quản lý nhà cho thuê</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-[#b85e15]"
          >
            <ArrowLeft className="size-4" /> Về trang chủ
          </Link>
          <div className="mt-10 flex items-center justify-between">
            <Image
              src="/ThumnailSeo.png"
              alt="HeyRoom"
              width={728}
              height={355}
              className="h-auto w-32 lg:hidden"
            />
            <p className="text-sm text-slate-500">
              Chưa có tài khoản?{" "}
              <Suspense fallback={<Link href="/register">Đăng ký</Link>}>
                <RegisterLink />
              </Suspense>
            </p>
          </div>
          <h1 className="mt-12 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
            Chào mừng trở lại.
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Đăng nhập để tiếp tục công việc của bạn.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-5" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="ban@heyroom.vn"
              error={errors.email?.message}
              leftElement={<Mail className="size-4" />}
              {...register("email")}
            />
            <Input
              label="Mật khẩu"
              type="password"
              autoComplete="current-password"
              placeholder="Nhập mật khẩu của bạn"
              error={errors.password?.message}
              leftElement={<LockKeyhole className="size-4" />}
              {...register("password")}
            />
            {errors.root && (
              <p
                role="alert"
                className="border-error-200 bg-error-50 text-error-700 border px-4 py-3 text-sm"
              >
                {errors.root.message}
              </p>
            )}
            <div className="flex justify-end">
              <Link
                href="/delete-account"
                className="text-sm font-medium text-slate-500 hover:text-[#b85e15]"
              >
                Cần hỗ trợ tài khoản?
              </Link>
            </div>
            <Button
              type="submit"
              loading={isSubmitting}
              size="lg"
              className="h-12 w-full rounded-full bg-[#123b70] hover:bg-[#0d2f5b]"
            >
              Đăng nhập <ArrowRight className="size-4" />
            </Button>
          </form>
          <p className="mt-10 text-xs leading-5 text-slate-500">
            Bằng việc tiếp tục, bạn đồng ý với{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2">
              chính sách bảo mật
            </Link>{" "}
            của HeyRoom.
          </p>
        </div>
      </section>
    </main>
  );
}
