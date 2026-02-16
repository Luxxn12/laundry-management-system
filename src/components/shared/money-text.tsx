import { formatCurrency } from "@/lib/utils";

export function MoneyText({ value }: { value: number }) {
  return <span className="font-semibold text-foreground">{formatCurrency(value)}</span>;
}
