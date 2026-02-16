"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { loginSchema } from "@/types";
import type { z } from "zod";
import { DEMO_DEFAULT_PASSWORD, login as loginService } from "@/services/auth.service";
import { useAppDispatch } from "@/store/hooks";
import { loginSuccess } from "@/store/slices/authSlice";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Image from "next/image";

const formSchema = loginSchema;

type FormValues = z.infer<typeof formSchema>;

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" }
  });
  const emailValue = form.watch("email");
  const passwordValue = form.watch("password");
  const canSubmit = emailValue.trim().length > 0 && passwordValue.trim().length > 0;

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const user = await loginService(values);
      dispatch(loginSuccess(user));
      window.localStorage.setItem("lms_session", JSON.stringify(user));
      toast.success(`Selamat datang, ${user.name}`);
      router.push(searchParams.get("next") ?? "/dashboard");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login gagal. Coba lagi.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center p-3 sm:p-4 md:p-6">
      <Card className="w-full max-w-6xl animate-enter overflow-hidden border-white/70 bg-white/72 shadow-[0_26px_54px_rgba(15,23,42,0.2)]">
        <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative order-2 hidden h-[250px] border-b border-white/40 sm:h-[290px] md:block lg:order-2 lg:h-auto lg:border-b-0 lg:border-l">
            <div className="absolute inset-0">
              <Image
                src="/login-hero.svg"
                alt="Laundry workspace"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950/78 via-slate-900/62 to-cyan-900/56" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_22%,rgba(125,211,252,0.32),transparent_46%),radial-gradient(circle_at_84%_84%,rgba(45,212,191,0.22),transparent_44%)]" />
            </div>
            <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 text-white sm:p-6 lg:p-10">
              <div>
                <p className="inline-flex rounded-full border border-white/35 bg-white/16 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.11em] text-white/95 sm:text-xs">
                  Laundry Operations Suite
                </p>
                <h2 className="mt-4 max-w-md text-xl font-semibold leading-tight sm:text-2xl lg:mt-6 lg:text-3xl">
                  Operasional outlet tetap ringkas, visibilitas bisnis tetap penuh.
                </h2>
                <p className="mt-2 max-w-md text-xs text-slate-200 sm:text-sm">
                  Pantau progress order, jadwal pickup, dan performa revenue dalam satu dashboard.
                </p>
              </div>
              <div className="grid max-w-lg gap-2 text-[11px] text-slate-100 sm:grid-cols-2 sm:gap-3 sm:text-xs">
                <div className="rounded-[10px] border border-white/28 bg-white/14 p-3 backdrop-blur-sm">
                  <p className="text-sm font-semibold text-white">Status Real-time</p>
                  <p className="mt-1">Bottleneck produksi cepat terdeteksi.</p>
                </div>
                <div className="rounded-[10px] border border-white/28 bg-white/14 p-3 backdrop-blur-sm">
                  <p className="text-sm font-semibold text-white">Role Access</p>
                  <p className="mt-1">Admin, supervisor, operator, kurir terpisah jelas.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 p-5 sm:p-7 lg:order-1 lg:p-12">
            <div className="mb-5 rounded-[10px] border border-sky-100/80 bg-[linear-gradient(145deg,rgba(2,132,199,0.12),rgba(20,184,166,0.1))] p-4 text-slate-700 md:hidden">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-700">Laundry Operations Suite</p>
              <p className="mt-2 text-sm font-medium leading-snug">Pantau order, pickup, dan revenue outlet dalam satu dashboard.</p>
            </div>
            <CardHeader className="p-0 pb-6">
              <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
                <div className="flex h-[78px] w-[78px] items-center justify-center rounded-[10px] bg-white/80 p-1 shadow-[0_14px_28px_rgba(15,23,42,0.12)] sm:h-[88px] sm:w-[88px]">
                  <Image src="/logo.png" alt="Logo perusahaan" width={68} height={68} className="h-[68px] w-[68px] rounded-[10px] object-cover sm:h-[78px] sm:w-[78px]" />
                </div>
                <div>
                  <CardTitle className="font-display text-2xl text-gradient sm:text-3xl md:text-4xl">Laundry Management System</CardTitle>
                  <CardDescription className="mt-2 text-sm sm:text-base">
                    Masuk untuk memantau operasional, performa outlet, dan profit harian dari satu dashboard.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 p-0">
              <div className="rounded-[10px] border border-white/75 bg-white/82 p-4 shadow-[0_14px_30px_rgba(15,23,42,0.09)] sm:p-6">
                <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="space-y-2">
                    <Label htmlFor="email" required>Email</Label>
                    <Input
                      id="email"
                      placeholder="name@lms.id"
                      required
                      aria-invalid={!!form.formState.errors.email}
                      {...form.register("email")}
                    />
                    {form.formState.errors.email ? (
                      <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">Gunakan email terdaftar, contoh: admin@lms.id.</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" required>Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="******"
                      required
                      aria-invalid={!!form.formState.errors.password}
                      {...form.register("password")}
                    />
                    {form.formState.errors.password ? (
                      <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">Akun demo default menggunakan password: {DEMO_DEFAULT_PASSWORD}</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loading || !canSubmit}
                  >
                    {loading ? "Memproses..." : "Masuk"}
                  </Button>
                </form>
              </div>
              <p className="text-xs text-muted-foreground">
                Dengan masuk, Anda menyetujui kebijakan penggunaan dan privasi internal.
              </p>
            </CardContent>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="page-shell flex min-h-screen items-center justify-center text-sm text-muted-foreground">Memuat login...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
