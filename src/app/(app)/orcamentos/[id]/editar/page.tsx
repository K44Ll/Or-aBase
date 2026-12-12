import { PageHeader } from "@/components/app-shell/page-header";
import { QuotationBuilder } from "@/components/quotations/builder/quotation-builder";
import { requireUser } from "@/lib/session";
import { formatBRLInput, formatQuantity, toDateInputValue } from "@/lib/utils";
import { listCustomerOptions } from "@/server/customers";
import { getOrCreateBusinessProfile } from "@/server/profile";
import { getQuotation } from "@/server/quotations";
import { notFound, redirect } from "next/navigation";

export const metadata = { title: "Editar orçamento" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function EditQuotationPage(props: PageProps<"/orcamentos/[id]/editar">) {
  const user = await requireUser();
  const { id } = await props.params;

  const [quotation, customers, profile] = await Promise.all([
    getQuotation(user.id, id),
    listCustomerOptions(user.id),
    getOrCreateBusinessProfile(user.id),
  ]);

  if (!quotation) notFound();
  if (quotation.status !== "DRAFT") redirect(`/orcamentos/${quotation.id}`);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title={`Editar orçamento #${quotation.number}`}
        description="Alterações só são possíveis enquanto o orçamento é um rascunho."
      />
      <QuotationBuilder
        mode="edit"
        customers={customers}
        defaults={{
          validityDays: profile.defaultValidityDays,
          notes: profile.defaultNotes,
          terms: profile.defaultTerms,
        }}
        initial={{
          id: quotation.id,
          customerId: quotation.customerId ?? "",
          title: quotation.title,
          description: quotation.description ?? "",
          issueDate: toDateInputValue(quotation.issueDate),
          validUntil: toDateInputValue(quotation.validUntil),
          notes: quotation.notes ?? "",
          terms: quotation.terms ?? "",
          discountCents: quotation.discountCents,
          additionCents: quotation.additionCents,
          items: quotation.items.map((item) => ({
            key: item.id,
            id: item.id,
            name: item.name,
            description: item.description ?? "",
            unit: item.unit ?? "",
            quantity: formatQuantity(item.quantity.toString()),
            unitPrice: formatBRLInput(item.unitPriceCents),
          })),
        }}
      />
    </div>
  );
}
