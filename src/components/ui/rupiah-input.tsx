import * as React from "react";
import { Input } from "@/components/ui/input";

type RupiahInputProps = Omit<React.ComponentProps<typeof Input>, "type" | "value" | "onChange" | "inputMode"> & {
  value?: number;
  onValueChange: (value: number) => void;
  allowEmpty?: boolean;
};

function formatRupiah(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)}`;
}

export const RupiahInput = React.forwardRef<HTMLInputElement, RupiahInputProps>(
  ({ value, onValueChange, allowEmpty = true, ...props }, ref) => {
    const displayValue = Number.isFinite(value) ? formatRupiah(value as number) : "";

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={(event) => {
          const numeric = event.target.value.replace(/\D/g, "");
          if (!numeric) {
            onValueChange(allowEmpty ? Number.NaN : 0);
            return;
          }
          onValueChange(Number(numeric));
        }}
        {...props}
      />
    );
  }
);

RupiahInput.displayName = "RupiahInput";
