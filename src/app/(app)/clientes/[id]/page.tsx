import { PageHeader } from "@/components/app-shell/page-header";
import { DeleteCustomerButton } from "@/components/customers/delete-customer-button";
import { StatusBadge } from "@/components/domain/status-badge";
import { Avatar, EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { requireUser } from "@/lib/session";
import { formatBRL, formatDate } from "@/lib/utils";
import { getCustomerWithQuotations } from "@/server/customers";
import { ArrowLeft, FileText, Mail, MapPin, PencilLine, Phone, Plus, Receipt } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: "Cliente" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function CustomerDetailPage(props: PageProps<"/clientes/[id]">) {
  const user = await requireUser();
  const { id } = await props.params;
  const customer = await getCustomerWithQuotations(user.id, id);
  if (!customer) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <div className="px-5 pt-5 md:px-8">
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Voltar para clientes
        </Link>
      </div>

      <PageHeader
        title={customer.name}
        description={customer.company ?? "Cliente sem empresa vinculada"}
        actions={
          <>
            <DeleteCustomerButton id={customer.id} />
            <Link href={`/clientes/${customer.id}/editar`} className={buttonClasses({ variant: "secondary" })}>
              <PencilLine className="size-4" /> Editar
            </Link>
            <Link href={`/orcamentos/novo?cliente=${customer.id}`} className={buttonClasses()}>
              <Plus className="size-4" /> Novo orçamento
            </Link>
          </>
        }
      />

      <div className="grid gap-4 px-5 pb-10 md:px-8 xl:grid-cols-[340px_minmax(0,1fr)] xl:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Informações</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-3">
            <div className="flex items-center gap-2.5">
              <Avatar name={customer.name} size="lg" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">{customer.name}</span>
                <span className="truncate text-xs text-subtle">{customer.company ?? "—"}</span>
              </div>
            </div>
            <dl className="flex flex-col gap-2 text-xs">
              <div className="flex items-center gap-2 text-muted">
                <Mail className="size-3.5 shrink-0 text-subtle" />
                <dd className="truncate">{customer.email ?? "E-mail não informado"}</dd>
              </div>
              <div className="flex items-center gap-2 text-muted">
                <Phone className="size-3.5 shrink-0 text-subtle" />
                <dd>{customer.phone ?? "Telefone não informado"}</dd>
              </div>
              <div className="flex items-start gap-2 text-muted">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-subtle" />
                <dd>{customer.address ?? "Endereço não informado"}</dd>
              </div>
              <div className="flex items-center gap-2 text-muted">
                <Receipt className="size-3.5 shrink-0 text-subtle" />
                <dd>{customer.document ?? "CPF/CNPJ não informado"}</dd>
              </div>
            </dl>
            {customer.notes ? (
              <p className="whitespace-pre-line rounded-md border border-border bg-surface-2/60 p-2.5 text-xs leading-relaxed text-muted">
                {customer.notes}
              </p>
            ) : null}
            <span className="text-[11px] text-subtle">
              Cliente desde {formatDate(customer.createdAt)}
            </span>
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <CardContent className="flex flex-col gap-1">
                <span className="text-[11px] text-subtle">Orçamentos</span>
                <span className="tabular font-display text-lg font-semibold">{customer.stats.count}</span>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex flex-col gap-1">
                <span className="text-[11px] text-subtle">Valor negociado</span>
                <span className="tabular font-display text-lg font-semibold">
                  {formatBRL(customer.stats.totalCents)}
                </span>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex flex-col gap-1">
                <span className="text-[11px] text-subtle">Aprovado ({customer.stats.approvedCount})</span>
                <span className="tabular font-display text-lg font-semibold text-primary">
                  {formatBRL(customer.stats.approvedCents)}
                </span>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between pb-0">
              <CardTitle>Histórico de orçamentos</CardTitle>
            </CardHeader>
            {customer.quotations.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={<FileText />}
                  title="Nenhum orçamento ainda"
                  description="Crie uma proposta para este cliente e acompanhe a resposta."
                  action={
                    <Link href={`/orcamentos/novo?cliente=${customer.id}`} className={buttonClasses({ size: "sm" })}>
                      <Plus className="size-3.5" /> Criar orçamento
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="pt-3">
                <Table>
                  <THead>
                    <TR className="hover:bg-transparent">
                      <TH className="w-14">Nº</TH>
                      <TH>Orçamento</TH>
                      <TH className="w-28">Status</TH>
                      <TH className="w-28 text-right">Total</TH>
                      <TH className="w-24">Emissão</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {customer.quotations.map((quotation) => (
                      <TR key={quotation.id}>
                        <TD className="tabular text-subtle">#{quotation.number}</TD>
                        <TD className="max-w-[30ch]">
                          <Link
                            href={`/orcamentos/${quotation.id}`}
                            className="block truncate font-medium hover:text-primary"
                          >
                            {quotation.title}
                          </Link>
                        </TD>
                        <TD><StatusBadge status={quotation.status} /></TD>
                        <TD className="tabular text-right">{formatBRL(quotation.totalCents)}</TD>
                        <TD className="tabular text-subtle">{formatDate(quotation.issueDate)}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
