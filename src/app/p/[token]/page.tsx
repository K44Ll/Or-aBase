import { LogoWordmark } from "@/components/brand/logo";
import { PublicDecision } from "@/components/public/public-decision";
import { buttonClasses } from "@/components/ui/button";
import { formatBRL, formatDate, formatDateTime, formatQuantity } from "@/lib/utils";
import { getPublicQuotation, recordPublicView, startOfToday } from "@/server/quotations";
import { CheckCircle2, Clock, Download, FileQuestion, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { after } from "next/server";

export const metadata: Metadata = { title: "Proposta comercial" };

// The whole page depends on the token in the URL, so it legitimately blocks.
export const instant = false;

type Snapshot = Record<string, string | null | undefined>;

function asSnapshot(value: unknown): Snapshot | null {
  return value && typeof value === "object" ? (value as Snapshot) : null;
}

export default async function PublicQuotationPage(props: PageProps<"/p/[token]">) {
  const { token } = await props.params;
  const quotation = await getPublicQuotation(token);

  if (!quotation || quotation.status === "DRAFT") {
    return (
      <div
        data-theme="light"
        className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-5 text-foreground"
      >
        <LogoWordmark />
        <div className="flex max-w-sm flex-col items-center gap-2 text-center">
          <FileQuestion className="size-8 text-subtle" aria-hidden />
          <h1 className="font-display text-lg font-semibold">Este link não está disponível</h1>
          <p className="text-xs leading-relaxed text-muted">
            O orçamento pode ter expirado ou o link foi revogado. Peça ao remetente um novo link
            de acesso.
          </p>
        </div>
      </div>
    );
  }

  // Record the view after the response is sent (never blocks the page).
  after(() => recordPublicView(token));

  const businessSnap = asSnapshot(quotation.businessSnapshot);
  const customerSnap = asSnapshot(quotation.customerSnapshot);
  const liveBusiness = quotation.user.businessProfile;

  const business = {
    name: businessSnap?.tradeName ?? liveBusiness?.tradeName ?? quotation.user.name,
    legalName: businessSnap?.legalName ?? liveBusiness?.legalName ?? null,
    email: businessSnap?.email ?? liveBusiness?.email ?? null,
    phone: businessSnap?.phone ?? liveBusiness?.phone ?? null,
    address: businessSnap?.address ?? liveBusiness?.address ?? null,
    document: businessSnap?.document ?? liveBusiness?.document ?? null,
  };

  const customer = {
    name: customerSnap?.name ?? quotation.customer?.name ?? "Cliente",
    company: customerSnap?.company ?? quotation.customer?.company ?? null,
    email: customerSnap?.email ?? quotation.customer?.email ?? null,
    phone: customerSnap?.phone ?? quotation.customer?.phone ?? null,
    document: customerSnap?.document ?? quotation.customer?.document ?? null,
  };

  const expired =
    quotation.status === "EXPIRED" ||
    ((quotation.status === "SENT" || quotation.status === "VIEWED") &&
      quotation.validUntil !== null &&
      quotation.validUntil < startOfToday());
  const decided = quotation.status === "APPROVED" || quotation.status === "REJECTED";
  const canRespond =
    (quotation.status === "SENT" || quotation.status === "VIEWED") && !expired;

  return (
    <div data-theme="light" className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pb-2 pt-6 sm:px-6 sm:pt-10">
        <LogoWordmark />
        <span className="text-[11px] font-medium uppercase tracking-wider text-subtle">
          Proposta comercial
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 sm:px-6">
        <article className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex flex-col gap-5 p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="flex flex-col gap-1">
                <h1 className="font-display text-lg font-semibold tracking-tight">{business.name}</h1>
                {business.legalName && business.legalName !== business.name ? (
                  <span className="text-[11px] text-muted">{business.legalName}</span>
                ) : null}
                <div className="flex flex-col gap-0.5 text-[11px] leading-relaxed text-muted">
                  {business.document ? <span>{business.document}</span> : null}
                  {business.address ? <span>{business.address}</span> : null}
                  {business.email || business.phone ? (
                    <span>
                      {[business.email, business.phone].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-0.5 sm:items-end sm:text-right">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">
                  Orçamento
                </span>
                <span className="tabular font-display text-xl font-semibold">#{quotation.number}</span>
                <span className="text-[11px] text-muted">Emissão: {formatDate(quotation.issueDate)}</span>
                <span className="text-[11px] text-muted">
                  Validade: {quotation.validUntil ? formatDate(quotation.validUntil) : "sem prazo"}
                </span>
              </div>
            </div>

            <div className="grid gap-3 rounded-lg border border-border bg-surface-2/50 p-3.5 sm:grid-cols-2">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">Para</span>
                <span className="text-xs font-semibold">{customer.name}</span>
                {customer.company ? (
                  <span className="text-[11px] text-muted">{customer.company}</span>
                ) : null}
                {customer.document ? (
                  <span className="text-[11px] text-muted">{customer.document}</span>
                ) : null}
              </div>
              <div className="flex flex-col gap-0.5 sm:items-end sm:text-right">
                <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">Contato</span>
                {customer.email ? <span className="text-[11px] text-muted">{customer.email}</span> : null}
                {customer.phone ? <span className="text-[11px] text-muted">{customer.phone}</span> : null}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="font-display text-base font-semibold tracking-tight">{quotation.title}</h2>
              {quotation.description ? (
                <p className="whitespace-pre-line text-xs leading-relaxed text-muted">
                  {quotation.description}
                </p>
              ) : null}
            </div>

            <div className="overflow-hidden rounded-lg border border-border">
              <div className="hidden grid-cols-[1fr_70px_90px_100px] gap-2 border-b border-border bg-surface-2 px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-subtle sm:grid">
                <span>Item</span>
                <span className="text-right">Qtd.</span>
                <span className="text-right">Valor un.</span>
                <span className="text-right">Total</span>
              </div>
              <ul className="divide-y divide-border">
                {quotation.items.map((item) => (
                  <li key={item.id} className="grid gap-1 px-3 py-2.5 sm:grid-cols-[1fr_70px_90px_100px] sm:items-center sm:gap-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-xs font-medium">{item.name}</span>
                      {item.description ? (
                        <span className="text-[11px] leading-relaxed text-subtle">{item.description}</span>
                      ) : null}
                      <span className="text-[10px] text-subtle sm:hidden">
                        {formatQuantity(item.quantity.toString())}
                        {item.unit ? ` ${item.unit}` : ""} × {formatBRL(item.unitPriceCents)}
                      </span>
                    </div>
                    <span className="tabular hidden text-right text-xs text-muted sm:block">
                      {formatQuantity(item.quantity.toString())}
                      {item.unit ? ` ${item.unit}` : ""}
                    </span>
                    <span className="tabular hidden text-right text-xs text-muted sm:block">
                      {formatBRL(item.unitPriceCents)}
                    </span>
                    <span className="tabular text-right text-xs font-medium">
                      {formatBRL(item.totalCents)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <dl className="ml-auto flex w-full max-w-64 flex-col gap-1.5 text-xs">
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

            {quotation.notes || quotation.terms ? (
              <div className="grid gap-4 border-t border-border pt-4 text-xs leading-relaxed text-muted sm:grid-cols-2">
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
                      Condições
                    </span>
                    <p className="whitespace-pre-line">{quotation.terms}</p>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 border-t border-border bg-surface-2/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <a href={`/api/p/${token}/pdf`} className={buttonClasses({ variant: "outline", size: "sm" })}>
              <Download className="size-3.5" /> Baixar PDF
            </a>
            <span className="text-[11px] text-subtle">
              Documento gerado em {formatDateTime(new Date())}
            </span>
          </div>
        </article>

        {canRespond ? <PublicDecision token={token} /> : null}

        {quotation.status === "APPROVED" ? (
          <div className="flex items-center gap-2 rounded-xl border border-[#BFE5CD] bg-[#EAF7EF] px-4 py-3 text-xs font-medium text-[#177A42]">
            <CheckCircle2 className="size-4 shrink-0" />
            Orçamento aprovado
            {quotation.approvedAt ? ` em ${formatDateTime(quotation.approvedAt)}` : ""}.
          </div>
        ) : null}

        {quotation.status === "REJECTED" ? (
          <div className="flex items-center gap-2 rounded-xl border border-[#F0C6C6] bg-[#FBEDED] px-4 py-3 text-xs font-medium text-[#A23B3B]">
            <XCircle className="size-4 shrink-0" />
            Orçamento recusado
            {quotation.rejectedAt ? ` em ${formatDateTime(quotation.rejectedAt)}` : ""}.
          </div>
        ) : null}

        {expired && !decided ? (
          <div className="flex items-center gap-2 rounded-xl border border-[#EDE0B8] bg-[#FBF6E7] px-4 py-3 text-xs font-medium text-[#8A6D1D]">
            <Clock className="size-4 shrink-0" />
            Este orçamento expirou em {quotation.validUntil ? formatDate(quotation.validUntil) : "—"}.
            Fale com o remetente para reativá-lo.
          </div>
        ) : null}

        <footer className="flex items-center justify-center gap-1.5 py-6 text-[11px] text-subtle">
          Gerado com <LogoWordmark compact /> OrçaBase
        </footer>
      </main>
    </div>
  );
}
