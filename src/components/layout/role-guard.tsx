"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/types";
import { useAppSelector } from "@/store/hooks";

export function RoleGuard({ allowed, children }: { allowed: Role[]; children: React.ReactNode }) {
  const role = useAppSelector((state) => state.auth.role);
  const router = useRouter();

  useEffect(() => {
    if (role && !allowed.includes(role)) {
      router.replace("/dashboard");
    }
  }, [role, allowed, router]);

  if (role && !allowed.includes(role)) {
    return (
      <div className="premium-panel rounded-[10px] p-10 text-center">
        <div className="text-lg font-semibold">Akses dibatasi</div>
        <p className="mt-2 text-sm text-muted-foreground">Role kamu tidak diizinkan membuka halaman ini.</p>
      </div>
    );
  }

  return <>{children}</>;
}
