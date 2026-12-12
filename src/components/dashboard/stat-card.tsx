import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  icon,
  highlight = false,
  secondary,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  highlight?: boolean;
  secondary?: { label: string; value: string };
}) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden p-4",
        highlight && "border-primary/30 bg-primary/[0.06]"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-subtle">
            {label}
          </span>
          <span
            className={cn(
              "tabular truncate font-display text-xl font-semibold tracking-tight",
              highlight ? "text-primary" : "text-foreground"
            )}
          >
            {value}
          </span>
          {hint ? <span className="text-[11px] text-muted">{hint}</span> : null}
        </div>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-md border [&_svg]:size-4",
            highlight
              ? "border-primary/30 bg-primary/12 text-primary"
              : "border-border bg-surface-2 text-muted"
          )}
          aria-hidden
        >
          {icon}
        </span>
      </div>
      {secondary ? (
        <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2 text-[11px]">
          <span className="text-subtle">{secondary.label}</span>
          <span className="tabular font-medium text-muted">{secondary.value}</span>
        </div>
      ) : null}
    </Card>
  );
}
