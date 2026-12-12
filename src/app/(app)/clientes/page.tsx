import { PageHeader } from "@/components/app-shell/page-header";
import { Avatar, EmptyState } from "@/components/ui/empty-state";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { requireUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { listCustomers } from "@/server/customers";
import { Plus, Search, Users } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Clientes" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function CustomersPage(props: PageProps<"/clientes">) {
  const user = await requireUser();
  const params = await props.searchParams;
  const q = typeof params.q === "string" && params.q.trim() ? params.q.trim() : undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const { customers, total, totalPages } = await listCustomers(user.id, { q, page });

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Clientes"
        description="Sua base de contatos comerciais, integrada aos orçamentos."
        actions={
          <Link href="/clientes/novo" className={buttonClasses({ size: "md" })}>
            <Plus className="size-4" /> Novo cliente
          </Link>
        }
      />

      <div className="flex flex-1 flex-col gap-4 px-5 pb-10 md:px-8">
        <form method="get" className="flex items-center gap-2">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-subtle" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Buscar por nome, empresa ou e-mail..."
              className="pl-8.5"
              aria-label="Buscar clientes"
            />
          </div>
          <Button variant="secondary" type="submit">
            Buscar
          </Button>
        </form>

        <Card className="overflow-hidden">
          {customers.length === 0 ? (
            <div className="p-4">
              {q ? (
                <EmptyState
                  icon={<Search />}
                  title="Nenhum cliente encontrado"
                  description="Tente outro termo de busca."
                  action={
                    <Link href="/clientes" className={buttonClasses({ variant: "outline", size: "sm" })}>
                      Limpar busca
                    </Link>
                  }
                />
              ) : (
                <EmptyState
                  icon={<Users />}
                  title="Cadastre seu primeiro cliente"
                  description="Clientes ficam vinculados aos orçamentos e ao histórico comercial."
                  action={
                    <Link href="/clientes/novo" className={buttonClasses({ size: "sm" })}>
                      <Plus className="size-3.5" /> Cadastrar cliente
                    </Link>
                  }
                />
              )}
            </div>
          ) : (
            <>
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Cliente</TH>
                    <TH className="w-36">Contato</TH>
                    <TH className="w-20 text-center">Orçam.</TH>
                    <TH className="w-24">Cadastro</TH>
                  </TR>
                </THead>
                <TBody>
                  {customers.map((customer) => (
                    <TR key={customer.id}>
                      <TD>
                        <Link
                          href={`/clientes/${customer.id}`}
                          className="flex items-center gap-2.5 hover:text-primary"
                        >
                          <Avatar name={customer.name} size="sm" />
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate font-medium">{customer.name}</span>
                            <span className="truncate text-[11px] text-subtle">
                              {customer.company ?? customer.email ?? "Sem empresa"}
                            </span>
                          </span>
                        </Link>
                      </TD>
                      <TD className="text-subtle">
                        <span className="block truncate">{customer.email ?? "—"}</span>
                        <span className="block truncate">{customer.phone ?? ""}</span>
                      </TD>
                      <TD className="tabular text-center text-muted">{customer._count.quotations}</TD>
                      <TD className="tabular text-subtle">{formatDate(customer.createdAt)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <div className="flex items-center justify-between border-t border-border px-4 py-3">
                <span className="text-[11px] text-subtle">{total} cliente(s)</span>
                <Pagination page={page} totalPages={totalPages} basePath="/clientes" searchParams={{ q }} />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
