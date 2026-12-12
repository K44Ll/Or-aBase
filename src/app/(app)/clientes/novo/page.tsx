import { PageHeader } from "@/components/app-shell/page-header";
import { CustomerForm } from "@/components/customers/customer-form";

export const metadata = { title: "Novo cliente" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default function NewCustomerPage() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Novo cliente"
        description="Cadastre um contato para vinculá-lo aos seus orçamentos."
      />
      <div className="px-5 pb-10 md:px-8">
        <CustomerForm
          initial={{
            name: "",
            company: "",
            email: "",
            phone: "",
            document: "",
            address: "",
            notes: "",
          }}
        />
      </div>
    </div>
  );
}
