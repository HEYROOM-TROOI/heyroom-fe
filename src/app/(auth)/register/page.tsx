"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { useRegister } from "@/api/endpoints/authentication";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerSchema, type RegisterFormValues } from "@/lib/validations";
import { safeReturnTo } from "@/lib/auth/safe-return-to";

export default function RegisterPage() {
  const router = useRouter();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });
  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerMutation.mutateAsync({
        data: {
          email: values.email,
          password: values.password,
          first_name: values.firstName,
          last_name: values.lastName || undefined,
          phone: values.phone,
        },
      });
      const returnTo = safeReturnTo(
        new URLSearchParams(window.location.search).get("returnTo"),
      );
      router.push(returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login");
    } catch {
      setError("root", { message: "Không thể tạo tài khoản lúc này. Vui lòng thử lại." });
    }
  };
  return (
    <main className="grid min-h-screen bg-[#f7f4ed] lg:grid-cols-[0.92fr_1.08fr]">
      <section className="relative hidden overflow-hidden bg-[#123b70] lg:block">
        <Image
          src="/thumnail.png"
          alt="Khu nhà HeyRoom"
          fill
          priority
          sizes="50vw"
          className="object-cover object-[58%_center]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(8,35,69,0.92),rgba(18,59,112,0.5),rgba(18,59,112,0.12))]" />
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
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-[#f6a12d]">BẮT ĐẦU GỌN GÀNG</p>
            <h2 className="mt-5 text-4xl leading-tight font-semibold tracking-[-0.04em]">
              Một không gian chung cho cả khu nhà.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/80">
              Tạo tài khoản để sẵn sàng quản lý mọi việc theo cách sáng rõ và chủ động hơn.
            </p>
          </div>
          <p className="text-sm text-white/70">Thiết kế cho nhịp vận hành mỗi ngày.</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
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
              Đã có tài khoản?{" "}
              <Link href="/login" className="font-semibold text-[#b85e15] hover:underline">
                Đăng nhập
              </Link>
            </p>
          </div>
          <h1 className="mt-12 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
            Tạo tài khoản.
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Điền thông tin cơ bản để bắt đầu cùng HeyRoom.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-9 space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Tên *"
                autoComplete="given-name"
                placeholder="Minh"
                error={errors.firstName?.message}
                leftElement={<UserRound className="size-4" />}
                {...register("firstName")}
              />
              <Input
                label="Họ"
                autoComplete="family-name"
                placeholder="Nguyễn"
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>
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
              label="Số điện thoại"
              type="tel"
              autoComplete="tel"
              placeholder="090 123 4567"
              error={errors.phone?.message}
              leftElement={<Phone className="size-4" />}
              {...register("phone")}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Mật khẩu"
                type="password"
                autoComplete="new-password"
                placeholder="Tối thiểu 8 ký tự"
                error={errors.password?.message}
                leftElement={<LockKeyhole className="size-4" />}
                {...register("password")}
              />
              <Input
                label="Xác nhận mật khẩu"
                type="password"
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>
            {errors.root && (
              <p
                role="alert"
                className="border-error-200 bg-error-50 text-error-700 border px-4 py-3 text-sm"
              >
                {errors.root.message}
              </p>
            )}
            <Button
              type="submit"
              loading={isSubmitting}
              size="lg"
              className="h-12 w-full rounded-full bg-[#123b70] hover:bg-[#0d2f5b]"
            >
              Tạo tài khoản <ArrowRight className="size-4" />
            </Button>
          </form>
          <p className="mt-7 text-xs leading-5 text-slate-500">
            Bằng việc tạo tài khoản, bạn đồng ý với{" "}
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
