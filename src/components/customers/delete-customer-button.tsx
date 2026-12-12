"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { deleteCustomerAction } from "@/server/actions/customers";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteCustomerButton({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)} className="text-danger hover:bg-danger/10 hover:text-danger">
        <Trash2 className="size-4" /> Excluir
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          const result = await deleteCustomerAction(id);
          setOpen(false);
          if (!result.ok) {
            toast({ title: "Não foi possível excluir", description: result.error, tone: "error" });
            return;
          }
          toast({
            title: "Cliente excluído.",
            description: result.data.softDeleted
              ? "O histórico de orçamentos foi preservado."
              : undefined,
            tone: "success",
          });
          router.push("/clientes");
          router.refresh();
        }}
        title="Excluir cliente?"
        description="Se houver orçamentos vinculados, o histórico comercial será preservado."
        confirmLabel="Excluir"
        destructive
      />
    </>
  );
}
