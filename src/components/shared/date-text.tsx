import { formatDateTime } from "@/lib/utils";

export function DateText({ value }: { value: string }) {
  return <span className="text-sm text-muted-foreground">{formatDateTime(value)}</span>;
}
