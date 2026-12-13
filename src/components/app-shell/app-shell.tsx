"use client";

import { LogoWordmark } from "@/components/brand/logo";
import { AiChatWidget } from "@/components/ai/ai-chat-widget";
import { Avatar } from "@/components/ui/empty-state";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  Activity,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/orcamentos", label: "Orçamentos", icon: FileText },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/atividades", label: "Atividades", icon: Activity },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Navegação principal">
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors",
              active
                ? "bg-primary/12 text-primary"
                : "text-muted hover:bg-surface-2 hover:text-foreground"
            )}
          >
            <item.icon
              className={cn(
                "size-4 shrink-0 transition-colors",
                active ? "text-primary" : "text-subtle group-hover:text-foreground"
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function UserCard({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface p-2">
      <Avatar name={name} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs font-medium text-foreground">{name}</span>
        <span className="truncate text-[11px] text-subtle">{email}</span>
      </div>
      <Menu label="Menu da conta">
        {(close) => (
          <>
            <MenuItem onClick={() => { close(); router.push("/configuracoes"); }}>
              <Settings /> Configurações
            </MenuItem>
            <MenuSeparator />
            <MenuItem destructive disabled={signingOut} onClick={() => { close(); void signOut(); }}>
              <LogOut /> Sair
            </MenuItem>
          </>
        )}
      </Menu>
    </div>
  );
}

export function AppShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col gap-4 p-3">
      <div className="flex items-center justify-between px-1 pt-1">
        <Link href="/dashboard" aria-label="OrçaBase, ir para o dashboard">
          <LogoWordmark />
        </Link>
        <button
          type="button"
          className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-foreground md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Fechar menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <Link
        href="/orcamentos/novo"
        className="flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-2"
      >
        <Plus className="size-4" /> Novo orçamento
      </Link>

      <NavLinks onNavigate={() => setMobileOpen(false)} />

      <div className="mt-auto flex flex-col gap-2">
        <span className="rounded-full border border-border px-2.5 py-1 text-center text-[10px] font-medium uppercase tracking-wider text-subtle">
          Plano Free
        </span>
        <UserCard name={user.name} email={user.email} />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-1">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-sidebar-border bg-sidebar md:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-sidebar-border bg-sidebar animate-slide-up">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col md:pl-60">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-foreground"
            aria-label="Abrir menu"
          >
            <MenuIcon className="size-5" />
          </button>
          <LogoWordmark compact />
          <span className="font-display text-sm font-semibold">OrçaBase</span>
        </header>

        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
        <AiChatWidget />
      </div>
    </div>
  );
}
