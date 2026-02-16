import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="premium-panel flex flex-col items-center justify-center gap-3 rounded-[10px] border border-dashed p-10 text-center">
      <div className="text-lg font-semibold">{title}</div>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      {actionLabel && onAction ? (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
