"use client";

import { ThemeSwatch } from "@/components/theme/theme-swatch";
import { THEMES, THEME_STORAGE_KEY, type ThemeId } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { setThemeAction } from "@/server/actions/theme";
import { Check } from "lucide-react";
import { useState, useTransition } from "react";

export function ThemePicker({ initialTheme }: { initialTheme: ThemeId }) {
  const [current, setCurrent] = useState<ThemeId>(initialTheme);
  const [, startTransition] = useTransition();

  function apply(theme: ThemeId) {
    // Compare with what is actually applied: localStorage can lead the cookie.
    if (document.documentElement.getAttribute("data-theme") === theme) {
      setCurrent(theme);
      return;
    }
    setCurrent(theme);
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // localStorage can be unavailable; the cookie still persists the choice.
    }
    startTransition(async () => {
      await setThemeAction(theme);
    });
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
      {THEMES.map((theme) => {
        const selected = theme.id === current;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => apply(theme.id)}
            aria-pressed={selected}
            className={cn(
              "group flex flex-col gap-2 rounded-lg border p-2.5 text-left transition-[border-color,box-shadow]",
              selected
                ? "border-primary/50 shadow-[0_0_0_1px_var(--primary)]"
                : "border-border hover:border-border-strong"
            )}
          >
            <ThemeSwatch themeId={theme.id} />
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-xs font-medium">{theme.name}</span>
                <span className="truncate text-[10px] text-subtle">{theme.description}</span>
              </div>
              {selected ? (
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-2.5" />
                </span>
              ) : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
