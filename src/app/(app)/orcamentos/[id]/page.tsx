import { PageHeader } from "@/components/app-shell/page-header";
import { ActivityIcon, eventMeta } from "@/components/domain/activity-icon";
import { StatusBadge } from "@/components/domain/status-badge";
import { QuotationActions } from "@/components/quotations/quotation-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { formatBRL, formatDate, formatDateTime, formatQuantity } from "@/lib/utils";
import { getQuotation } from "@/server/quotations";
import { ArrowLeft, CalendarDays, FileText, User } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: "Orçamento" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function QuotationDetailPage(props: PageProps<"/orcamentos/[id]">) {
  const user = await requireUser();
  const { id } = await props.params;
  const quotation = await getQuotation(user.id, id);
  if (!quotation) notFound();

  const activeToken = quotation.publicTokens[0] ?? null;

  return (
    <div className="flex flex-1 flex-col">
      <div className="px-5 pt-5 md:px-8">
        <Link
          href="/orcamentos"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Voltar para orçamentos
        </Link>
      </div>

      <PageHeader
        title={quotation.title}
        description={`Orçamento #${quotation.number} · criado em ${formatDate(quotation.createdAt)}`}
        actions={
          <QuotationActions
            id={quotation.id}
            number={quotation.number}
            title={quotation.title}
            status={quotation.status}
            archived={Boolean(quotation.archivedAt)}
            activeToken={activeToken ? { id: activeToken.id, token: activeToken.token } : null}
          />
        }
      />

      <div className="grid flex-1 gap-4 px-5 pb-10 md:px-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          {quotation.archivedAt ? (
            <div className="rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
              Este orçamento está arquivado. Restaure para compartilhar novamente.
            </div>
          ) : null}

          <Card>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                  Cliente
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <User className="size-3.5 text-subtle" />
                  {quotation.customer ? (
                    <Link href={`/clientes/${quotation.customer.id}`} className="hover:text-primary">
                      {quotation.customer.name}
                    </Link>
                  ) : (
                    "Sem cliente"
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                  Status
                </span>
                <span><StatusBadge status={quotation.status} /></span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                  Emissão
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <CalendarDays className="size-3.5 text-subtle" />
                  {formatDate(quotation.issueDate)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                  Validade
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <CalendarDays className="size-3.5 text-subtle" />
                  {quotation.validUntil ? formatDate(quotation.validUntil) : "Sem validade"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Itens</CardTitle>
              <span className="text-[11px] text-subtle">
                {quotation.items.length} {quotation.items.length === 1 ? "item" : "itens"}
              </span>
            </CardHeader>
            <CardContent className="flex flex-col gap-0 pt-3">
              {quotation.description ? (
                <p className="mb-4 whitespace-pre-line text-xs leading-relaxed text-muted">
                  {quotation.description}
                </p>
              ) : null}

              <div className="divide-y divide-border rounded-md border border-border">
                {quotation.items.map((item) => (
                  <div key={item.id} className="grid grid-cols-[1fr_auto] gap-3 px-3 py-2.5">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-xs font-medium">{item.name}</span>
                      {item.description ? (
                        <span className="text-[11px] leading-relaxed text-subtle">
                          {item.description}
                        </span>
                      ) : null}
                      <span className="tabular text-[11px] text-subtle">
                        {formatQuantity(item.quantity.toString())}
                        {item.unit ? ` ${item.unit}` : ""} × {formatBRL(item.unitPriceCents)}
                      </span>
                    </div>
                    <span className="tabular self-center text-xs font-medium">
                      {formatBRL(item.totalCents)}
                    </span>
                  </div>
                ))}
              </div>

              <dl className="ml-auto mt-3 flex w-full max-w-60 flex-col gap-1.5 text-xs">
                <div className="flex justify-between text-muted">
                  <dt>Subtotal</dt>
                  <dd className="tabular text-foreground">{formatBRL(quotation.subtotalCents)}</dd>
                </div>
                {quotation.discountCents > 0 ? (
                  <div className="flex justify-between text-muted">
                    <dt>Desconto</dt>
                    <dd className="tabular text-foreground">− {formatBRL(quotation.discountCents)}</dd>
                  </div>
                ) : null}
                {quotation.additionCents > 0 ? (
                  <div className="flex justify-between text-muted">
                    <dt>Acréscimo</dt>
                    <dd className="tabular text-foreground">+ {formatBRL(quotation.additionCents)}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between border-t border-border pt-2">
                  <dt className="font-medium text-muted">Total</dt>
                  <dd className="tabular font-display text-lg font-semibold text-primary">
                    {formatBRL(quotation.totalCents)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {quotation.notes || quotation.terms ? (
            <Card>
              <CardHeader>
                <CardTitle>Observações e condições</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 pt-3 text-xs leading-relaxed text-muted sm:grid-cols-2">
                {quotation.notes ? (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                      Observações
                    </span>
                    <p className="whitespace-pre-line">{quotation.notes}</p>
                  </div>
                ) : null}
                {quotation.terms ? (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                      Condições comerciais
                    </span>
                    <p className="whitespace-pre-line">{quotation.terms}</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Histórico</CardTitle>
              <span className="text-[11px] text-subtle">{quotation.events.length}</span>
            </CardHeader>
            <CardContent className="pt-3">
              {quotation.events.length === 0 ? (
                <p className="flex items-center gap-2 text-xs text-muted">
                  <FileText className="size-3.5" /> Nenhum evento registrado.
                </p>
              ) : (
                <ol className="relative flex flex-col gap-4 before:absolute before:bottom-1 before:left-3.5 before:top-1 before:w-px before:bg-border">
                  {quotation.events.map((event) => {
                    const meta = eventMeta(event.type);
                    const source =
                      event.metadata && typeof event.metadata === "object" && "source" in event.metadata
                        ? String((event.metadata as Record<string, unknown>).source)
                        : null;
                    return (
                      <li key={event.id} className="relative flex items-start gap-3">
                        <ActivityIcon type={event.type} />
                        <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                          <span className="text-xs font-medium leading-tight text-foreground">
                            {meta.label}
                          </span>
                          <span className="text-[11px] text-subtle">
                            {formatDateTime(event.createdAt)}
                            {source === "public-link" ? " · via link público" : ""}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
