import { PageHeader } from "@/components/app-shell/page-header";
import { QuotationBuilder } from "@/components/quotations/builder/quotation-builder";
import { requireUser } from "@/lib/session";
import { toDateInputValue } from "@/lib/utils";
import { listCustomerOptions } from "@/server/customers";
import { getOrCreateBusinessProfile } from "@/server/profile";

export const metadata = { title: "Novo orçamento" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function NewQuotationPage(props: PageProps<"/orcamentos/novo">) {
  const user = await requireUser();
  const params = await props.searchParams;
  const [customers, profile] = await Promise.all([
    listCustomerOptions(user.id),
    getOrCreateBusinessProfile(user.id),
  ]);

  const preselected =
    typeof params.cliente === "string" && customers.some((customer) => customer.id === params.cliente)
      ? params.cliente
      : "";

  const today = toDateInputValue(new Date());
  const validUntilDate = new Date();
  validUntilDate.setDate(validUntilDate.getDate() + profile.defaultValidityDays);
  const validUntil = toDateInputValue(validUntilDate);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Novo orçamento"
        description="Monte a proposta, confira os cálculos e salve como rascunho."
      />
      <QuotationBuilder
        mode="create"
        customers={customers}
        defaults={{
          validityDays: profile.defaultValidityDays,
          notes: profile.defaultNotes,
          terms: profile.defaultTerms,
        }}
        initial={{
          customerId: preselected,
          title: "",
          description: "",
          issueDate: today,
          validUntil,
          notes: profile.defaultNotes ?? "",
          terms: profile.defaultTerms ?? "",
          discountCents: 0,
          additionCents: 0,
          items: [],
        }}
      />
    </div>
  );
}
