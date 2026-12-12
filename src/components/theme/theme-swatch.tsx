import { cn } from "@/lib/utils";

/** A miniature, purely visual preview of a theme's palette. */
export function ThemeSwatch({ themeId, className }: { themeId: string; className?: string }) {
  return (
    <div
      data-theme={themeId}
      aria-hidden
      className={cn(
        "rounded-md border border-[var(--border)] bg-[var(--bg)] p-2.5",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className="size-3 rounded-[4px] bg-[var(--primary)]" />
        <span className="h-1.5 w-10 rounded-full bg-[var(--fg-2)]" />
        <span className="ml-auto h-3 w-8 rounded-sm bg-[var(--surface-2)]" />
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto] gap-1.5">
        <div className="flex flex-col gap-1 rounded-sm border border-[var(--border)] bg-[var(--surface)] p-1.5">
          <span className="h-1 w-8 rounded-full bg-[var(--fg-3)]" />
          <span className="h-1.5 w-12 rounded-full bg-[var(--fg)]" />
          <span className="h-1 w-6 rounded-full bg-[var(--primary)]" />
        </div>
        <div className="w-9 rounded-sm bg-[var(--primary)]" />
      </div>
    </div>
  );
}
