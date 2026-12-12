import { PageHeader } from "@/components/app-shell/page-header";
import { CustomerForm } from "@/components/customers/customer-form";
import { requireUser } from "@/lib/session";
import { getCustomer } from "@/server/customers";
import { notFound } from "next/navigation";

export const metadata = { title: "Editar cliente" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function EditCustomerPage(props: PageProps<"/clientes/[id]/editar">) {
  const user = await requireUser();
  const { id } = await props.params;
  const customer = await getCustomer(user.id, id);
  if (!customer) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Editar cliente" description={customer.name} />
      <div className="px-5 pb-10 md:px-8">
        <CustomerForm
          initial={{
            id: customer.id,
            name: customer.name,
            company: customer.company ?? "",
            email: customer.email ?? "",
            phone: customer.phone ?? "",
            document: customer.document ?? "",
            address: customer.address ?? "",
            notes: customer.notes ?? "",
          }}
        />
      </div>
    </div>
  );
}
