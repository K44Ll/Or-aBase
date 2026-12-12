import { PageHeader } from "@/components/app-shell/page-header";
import { ActivityFeed } from "@/components/domain/activity-feed";
import { StatusBadge } from "@/components/domain/status-badge";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/session";
import { formatBRL, formatDate } from "@/lib/utils";
import { getDashboardData, RANGE_LABEL, type DashboardRange } from "@/server/dashboard";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Palette,
  Plus,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Dashboard" };

const RANGES: DashboardRange[] = ["30d", "90d", "12m", "all"];

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("pt-BR", {
      hour: "numeric",
      hour12: false,
      timeZone: "America/Sao_Paulo",
    }).format(new Date())
  );
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

const STATUS_ORDER = [
  { key: "DRAFT", label: "Rascunhos", color: "var(--fg-3)" },
  { key: "SENT", label: "Enviados", color: "var(--info)" },
  { key: "VIEWED", label: "Visualizados", color: "var(--primary)" },
  { key: "APPROVED", label: "Aprovados", color: "var(--success)" },
  { key: "REJECTED", label: "Rejeitados", color: "var(--danger)" },
  { key: "EXPIRED", label: "Expirados", color: "var(--warning)" },
] as const;

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function DashboardPage(props: PageProps<"/dashboard">) {
  const user = await requireUser();
  const params = await props.searchParams;
  const rangeParam = typeof params.periodo === "string" ? params.periodo : "";
  const range: DashboardRange = (RANGES as string[]).includes(rangeParam)
    ? (rangeParam as DashboardRange)
    : "90d";

  const data = await getDashboardData(user.id, range);
  const firstName = user.name.split(" ")[0];
  const isEmpty = data.counts.total === 0 && data.customersCount === 0;
  const maxStatus = Math.max(1, ...STATUS_ORDER.map((status) => data.counts[status.key.toLowerCase() as keyof typeof data.counts] ?? 0));

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description="Acompanhe seus orçamentos, respostas e valores em um só lugar."
        actions={
          <>
            <div className="flex items-center rounded-md border border-border bg-surface p-0.5">
              {RANGES.map((value) => (
                <Link
                  key={value}
                  href={`/dashboard?periodo=${value}`}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    range === value
                      ? "bg-primary/12 text-primary"
                      : "text-muted hover:bg-surface-2 hover:text-foreground"
                  }`}
                >
                  {value === "30d" ? "30d" : value === "90d" ? "90d" : value === "12m" ? "12m" : "Tudo"}
                </Link>
              ))}
            </div>
            <Link href="/orcamentos/novo" className={buttonClasses()}>
              <Plus className="size-4" /> Novo orçamento
            </Link>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-4 px-5 pb-10 md:px-8">
        <p className="-mt-3 text-[11px] text-subtle">{RANGE_LABEL[range]}</p>

        {isEmpty ? (
          <Card>
            <CardContent className="flex flex-col gap-6 p-6">
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  Bem-vindo ao OrçaBase
                </h2>
                <p className="max-w-lg text-xs leading-relaxed text-muted">
                  Organize clientes, crie propostas profissionais e acompanhe a resposta de cada
                  orçamento. Comece por aqui:
                </p>
              </div>
              <ol className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Users, title: "1. Cadastre um cliente", description: "Sua base comercial começa aqui.", href: "/clientes/novo", cta: "Novo cliente" },
                  { icon: FileText, title: "2. Crie um orçamento", description: "Monte os itens e confira os cálculos.", href: "/orcamentos/novo", cta: "Novo orçamento" },
                  { icon: Settings, title: "3. Configure sua empresa", description: "Logo, contato e condições padrão.", href: "/configuracoes/empresa", cta: "Configurar" },
                ].map((step) => (
                  <li key={step.title} className="flex flex-col gap-2 rounded-lg border border-border bg-surface-2/40 p-4">
                    <step.icon className="size-4 text-primary" aria-hidden />
                    <span className="text-xs font-semibold">{step.title}</span>
                    <span className="text-[11px] leading-relaxed text-muted">{step.description}</span>
                    <Link
                      href={step.href}
                      className="mt-auto inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                    >
                      {step.cta} <ArrowUpRight className="size-3" />
                    </Link>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Valor aprovado"
              value={formatBRL(data.values.approvedCents)}
              hint={`${data.counts.approved} orçamento(s) aprovado(s)`}
              icon={<CheckCircle2 />}
              highlight
            />
            <StatCard
              label="Em aberto"
              value={formatBRL(data.values.openCents)}
              hint={`${data.counts.open} aguardando resposta`}
              icon={<FileText />}
            />
            <StatCard
              label="Valor negociado"
              value={formatBRL(data.values.negotiatedCents)}
              hint={`${data.counts.total} orçamento(s) no período`}
              icon={<Wallet />}
            />
            <StatCard
              label="Clientes"
              value={String(data.customersCount)}
              hint={data.expiringSoon > 0 ? `${data.expiringSoon} proposta(s) expiram em 7 dias` : "Base de clientes ativa"}
              icon={<Users />}
            />
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <CardTitle>Movimento dos últimos 6 meses</CardTitle>
                <span className="text-[11px] text-subtle">Criados vs. aprovados</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-subtle">
                <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-primary/20" /> criados</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-primary" /> aprovados</span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <MonthlyChart months={data.months} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Distribuição por status</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 pt-3">
              {STATUS_ORDER.map((status) => {
                const count = data.counts[status.key.toLowerCase() as keyof typeof data.counts] ?? 0;
                return (
                  <div key={status.key} className="flex items-center gap-2.5">
                    <span className="w-24 shrink-0 text-[11px] text-muted">{status.label}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${(count / maxStatus) * 100}%`, background: status.color }}
                      />
                    </div>
                    <span className="tabular w-6 text-right text-[11px] text-subtle">{count}</span>
                  </div>
                );
              })}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link href="/orcamentos/novo" className={buttonClasses({ variant: "outline", size: "sm", className: "justify-start" })}>
                  <Plus className="size-3.5" /> Orçamento
                </Link>
                <Link href="/clientes/novo" className={buttonClasses({ variant: "outline", size: "sm", className: "justify-start" })}>
                  <Users className="size-3.5" /> Cliente
                </Link>
                <Link href="/configuracoes/aparencia" className={buttonClasses({ variant: "outline", size: "sm", className: "justify-start" })}>
                  <Palette className="size-3.5" /> Aparência
                </Link>
                <Link href="/configuracoes/empresa" className={buttonClasses({ variant: "outline", size: "sm", className: "justify-start" })}>
                  <Settings className="size-3.5" /> Empresa
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Orçamentos recentes</CardTitle>
              <Link href="/orcamentos" className="text-[11px] font-medium text-primary hover:underline">
                Ver todos
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              {data.recentQuotations.length === 0 ? (
                <EmptyState
                  icon={<FileText />}
                  title="Nenhum orçamento ainda"
                  description="Crie o primeiro e ele aparecerá aqui."
                  action={
                    <Link href="/orcamentos/novo" className={buttonClasses({ size: "sm" })}>
                      <Plus className="size-3.5" /> Criar orçamento
                    </Link>
                  }
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {data.recentQuotations.map((quotation) => (
                    <li key={quotation.id}>
                      <Link
                        href={`/orcamentos/${quotation.id}`}
                        className="group flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 text-[11px] font-semibold text-subtle">
                          #{quotation.number}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-xs font-medium group-hover:text-primary">
                            {quotation.title}
                          </span>
                          <span className="truncate text-[11px] text-subtle">
                            {quotation.customer?.name ?? "Sem cliente"} · {formatDate(quotation.updatedAt)}
                          </span>
                        </span>
                        <span className="hidden flex-col items-end gap-1 sm:flex">
                          <span className="tabular text-xs font-medium">{formatBRL(quotation.totalCents)}</span>
                          <StatusBadge status={quotation.status} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Atividade recente</CardTitle>
              <Link href="/atividades" className="text-[11px] font-medium text-primary hover:underline">
                Ver tudo
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              {data.recentEvents.length === 0 ? (
                <EmptyState
                  icon={<Activity />}
                  title="Sem atividade ainda"
                  description="Eventos de orçamentos aparecem aqui."
                />
              ) : (
                <ActivityFeed events={data.recentEvents} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
