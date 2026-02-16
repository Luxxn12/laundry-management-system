"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (!segments.length) return null;

  return (
    <div className="flex items-center gap-2 rounded-[10px] border border-white/70 bg-white/70 px-3 py-1.5 text-sm text-muted-foreground shadow-[0_6px_14px_rgba(15,23,42,0.06)]">
      <Link href="/dashboard" className="font-semibold text-slate-800">
        Home
      </Link>
      {segments.map((segment, index) => {
        const href = "/" + segments.slice(0, index + 1).join("/");
        const label = segment.replace(/\[|\]/g, "");
        return (
          <span key={href} className="flex items-center gap-2">
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <Link href={href} className="capitalize text-slate-600 hover:text-blue-700">
              {label}
            </Link>
          </span>
        );
      })}
    </div>
  );
}
