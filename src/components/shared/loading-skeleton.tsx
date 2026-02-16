import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSkeleton() {
  return (
    <div className="grid gap-4 rounded-[10px] border border-white/70 bg-white/70 p-5 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-36 w-full" />
    </div>
  );
}
