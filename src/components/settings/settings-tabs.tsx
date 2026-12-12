"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/configuracoes/perfil", label: "Perfil" },
  { href: "/configuracoes/empresa", label: "Empresa" },
  { href: "/configuracoes/aparencia", label: "Aparência" },
  { href: "/configuracoes/plano", label: "Plano" },
];

export function SettingsTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Seções de configuração"
      className="flex items-center gap-1 overflow-x-auto rounded-lg border border-border bg-surface p-1"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? "bg-primary/12 text-primary"
                : "text-muted hover:bg-surface-2 hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
