import { PageHeader } from "@/components/app-shell/page-header";
import { StatusBadge, statusLabel } from "@/components/domain/status-badge";
import { QuotationRowActions } from "@/components/quotations/quotation-row-actions";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { requireUser } from "@/lib/session";
import { formatBRL, formatDate } from "@/lib/utils";
import { expireOverdueQuotations, listQuotations } from "@/server/quotations";
import type { QuotationStatus } from "@prisma/client";
import { FileText, Plus, Search } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const metadata = { title: "Orçamentos" };

const STATUSES: QuotationStatus[] = ["DRAFT", "SENT", "VIEWED", "APPROVED", "REJECTED", "EXPIRED"];

function isStatus(value: string): value is QuotationStatus {
  return (STATUSES as string[]).includes(value);
}

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function QuotationsPage(props: PageProps<"/orcamentos">) {
  const user = await requireUser();
  const params = await props.searchParams;

  const q = typeof params.q === "string" && params.q.trim() ? params.q.trim() : undefined;
  const statusParam = typeof params.status === "string" ? params.status : "";
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Math.max(1, Number(params.page) || 1);
  const archived = params.arquivados === "1";
  const sortParam = typeof params.ordem === "string" ? params.ordem : "";
  const sort: "recent" | "value" | "validity" =
    sortParam === "valor" ? "value" : sortParam === "validade" ? "validity" : "recent";

  await expireOverdueQuotations(user.id);
  const { quotations, totalPages, total } = await listQuotations(user.id, {
    q,
    status,
    page,
    archived,
    sort,
  });

  const hasFilters = Boolean(q || status);

  const tabHref = (value?: QuotationStatus, sortValue?: string) => {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (value) search.set("status", value);
    if (archived) search.set("arquivados", "1");
    if (sortValue && sortValue !== "recent") search.set("ordem", sortValue);
    const query = search.toString();
    return query ? `/orcamentos?${query}` : "/orcamentos";
  };

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Orçamentos"
        description={
          archived
            ? "Orçamentos arquivados."
            : "Crie, acompanhe e compartilhe suas propostas."
        }
        actions={
          <Link href="/orcamentos/novo" className={buttonClasses({ size: "md" })}>
            <Plus className="size-4" /> Novo orçamento
          </Link>
        }
      />

      <div className="flex flex-1 flex-col gap-4 px-5 pb-10 md:px-8">
        <div className="flex flex-col gap-3">
          <form method="get" className="flex items-center gap-2">
            {status ? <input type="hidden" name="status" value={status} /> : null}
            {archived ? <input type="hidden" name="arquivados" value="1" /> : null}
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-subtle" />
              <Input
                name="q"
                defaultValue={q}
                placeholder="Buscar por título, cliente ou número..."
                className="pl-8.5"
                aria-label="Buscar orçamentos"
              />
            </div>
            <Button variant="secondary" type="submit">
              Buscar
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={tabHref()}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                !status
                  ? "border-primary/30 bg-primary/12 text-primary"
                  : "border-border text-muted hover:bg-surface-2 hover:text-foreground"
              )}
            >
              Todos
            </Link>
            {STATUSES.map((value) => (
              <Link
                key={value}
                href={tabHref(value)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  status === value
                    ? "border-primary/30 bg-primary/12 text-primary"
                    : "border-border text-muted hover:bg-surface-2 hover:text-foreground"
                )}
              >
                {statusLabel(value)}
              </Link>
            ))}
            <span className="mx-1 h-4 w-px bg-border" aria-hidden />
            {[
              { label: "Recentes", value: "recent" },
              { label: "Maior valor", value: "valor" },
              { label: "Validade", value: "validade" },
            ].map((option) => (
              <Link
                key={option.value}
                href={tabHref(status, option.value)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  sort ===
                    (option.value === "valor" ? "value" : option.value === "validade" ? "validity" : "recent")
                    ? "border-primary/30 bg-primary/12 text-primary"
                    : "border-border text-muted hover:bg-surface-2 hover:text-foreground"
                )}
              >
                {option.label}
              </Link>
            ))}
            <span className="mx-1 h-4 w-px bg-border" aria-hidden />
            <Link
              href={
                archived
                  ? tabHref(status ? status : undefined)
                  : `${tabHref(status ? status : undefined)}${tabHref(status ? status : undefined).includes("?") ? "&" : "?"}arquivados=1`
              }
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                archived
                  ? "border-primary/30 bg-primary/12 text-primary"
                  : "border-border text-muted hover:bg-surface-2 hover:text-foreground"
              )}
            >
              {archived ? "Ver ativos" : "Arquivados"}
            </Link>
          </div>
        </div>

        <Card className="overflow-hidden">
          {quotations.length === 0 ? (
            <div className="p-4">
              {hasFilters ? (
                <EmptyState
                  icon={<Search />}
                  title="Nenhum orçamento encontrado"
                  description="Tente outro termo de busca ou remova os filtros."
                  action={
                    <Link href="/orcamentos" className={buttonClasses({ variant: "outline", size: "sm" })}>
                      Limpar filtros
                    </Link>
                  }
                />
              ) : (
                <EmptyState
                  icon={<FileText />}
                  title={archived ? "Nada arquivado" : "Seu primeiro orçamento começa aqui"}
                  description={
                    archived
                      ? "Orçamentos arquivados aparecem aqui."
                      : "Crie uma proposta profissional em minutos, compartilhe por link e acompanhe a resposta do cliente."
                  }
                  action={
                    !archived ? (
                      <Link href="/orcamentos/novo" className={buttonClasses({ size: "sm" })}>
                        <Plus className="size-3.5" /> Criar orçamento
                      </Link>
                    ) : undefined
                  }
                />
              )}
            </div>
          ) : (
            <>
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH className="w-14">Nº</TH>
                    <TH>Orçamento</TH>
                    <TH className="w-28">Status</TH>
                    <TH className="w-28 text-right">Total</TH>
                    <TH className="w-24">Validade</TH>
                    <TH className="w-24">Atualizado</TH>
                    <TH className="w-10" />
                  </TR>
                </THead>
                <TBody>
                  {quotations.map((quotation) => (
                    <TR key={quotation.id}>
                      <TD className="tabular text-subtle">#{quotation.number}</TD>
                      <TD className="max-w-[28ch]">
                        <Link
                          href={`/orcamentos/${quotation.id}`}
                          className="block truncate font-medium hover:text-primary"
                        >
                          {quotation.title}
                        </Link>
                        <span className="block truncate text-[11px] text-subtle">
                          {quotation.customer?.name ?? "Sem cliente"} · {quotation._count.items} ite{quotation._count.items === 1 ? "m" : "ns"}
                        </span>
                      </TD>
                      <TD>
                        <StatusBadge status={quotation.status} />
                      </TD>
                      <TD className="tabular text-right font-medium">
                        {formatBRL(quotation.totalCents)}
                      </TD>
                      <TD className="tabular text-subtle">
                        {quotation.validUntil ? formatDate(quotation.validUntil) : "—"}
                      </TD>
                      <TD className="tabular text-subtle">{formatDate(quotation.updatedAt)}</TD>
                      <TD>
                        <QuotationRowActions
                          id={quotation.id}
                          status={quotation.status}
                          archived={Boolean(quotation.archivedAt)}
                        />
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <div className="flex items-center justify-between border-t border-border px-4 py-3">
                <span className="text-[11px] text-subtle">{total} orçamento(s)</span>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  basePath="/orcamentos"
                  searchParams={{
                    q,
                    status,
                    arquivados: archived ? "1" : undefined,
                    ordem: sortParam || undefined,
                  }}
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
