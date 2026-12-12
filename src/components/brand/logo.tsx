import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={cn("size-8 text-primary", className)}
    >
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="9"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <circle cx="12.5" cy="16" r="5.5" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M16.5 10.5h3a2.75 2.75 0 0 1 0 5.5h-3"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 16h3.75a3 3 0 0 1 0 6h-3.75"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoWordmark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={compact ? "size-7" : "size-8"} />
      {!compact ? (
        <span className="font-display text-[15px] font-semibold tracking-tight text-foreground">
          Orça<span className="text-primary">Base</span>
        </span>
      ) : null}
    </span>
  );
}
