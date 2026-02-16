"use client";

import { useAppSelector } from "@/store/hooks";
import type { Role } from "@/types";

export function RequireRole({ allowed, children }: { allowed: Role[]; children: React.ReactNode }) {
  const role = useAppSelector((state) => state.auth.role);
  if (!role || !allowed.includes(role)) return null;
  return <>{children}</>;
}
