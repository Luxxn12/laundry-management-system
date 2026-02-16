"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isHydrated, role } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (role === "OPERATOR" && pathname.startsWith("/reports")) {
      router.replace("/dashboard");
      return;
    }

    if (role === "COURIER" && !pathname.startsWith("/delivery") && !pathname.startsWith("/notifications")) {
      router.replace("/delivery");
    }
  }, [isAuthenticated, isHydrated, role, router, pathname]);

  if (!isHydrated) {
    return (
      <div className="page-shell flex min-h-screen items-center justify-center p-6">
        <div className="premium-panel rounded-[10px] px-6 py-5 text-sm text-muted-foreground">Memuat sesi...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="page-shell flex min-h-screen items-center justify-center p-6">
        <div className="premium-panel rounded-[10px] px-6 py-5 text-sm text-muted-foreground">Mengalihkan ke login...</div>
      </div>
    );
  }

  return <>{children}</>;
}
