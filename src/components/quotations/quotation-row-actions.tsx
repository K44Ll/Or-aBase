"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import {
  deleteQuotationAction,
  duplicateQuotationAction,
  setQuotationArchivedAction,
} from "@/server/actions/quotations";
import { Archive, ArchiveRestore, Copy, Eye, PencilLine, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function QuotationRowActions({
  id,
  status,
  archived,
}: {
  id: string;
  status: string;
  archived: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  function run(fn: () => Promise<{ ok: boolean; error?: string; data?: { id: string } }>, successMessage: string) {
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) {
        toast({ title: "Não foi possível concluir", description: result.error, tone: "error" });
        return;
      }
      toast({ title: successMessage, tone: "success" });
      if (result.data?.id) router.push(`/orcamentos/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <>
      <Menu label="Ações do orçamento">
        {(close) => (
          <>
            <MenuItem onClick={() => { close(); router.push(`/orcamentos/${id}`); }}>
              <Eye /> Abrir
            </MenuItem>
            {status === "DRAFT" ? (
              <MenuItem onClick={() => { close(); router.push(`/orcamentos/${id}/editar`); }}>
                <PencilLine /> Editar
              </MenuItem>
            ) : null}
            <MenuItem
              disabled={pending}
              onClick={() => { close(); run(() => duplicateQuotationAction(id), "Orçamento duplicado."); }}
            >
              <Copy /> Duplicar
            </MenuItem>
            <MenuItem
              disabled={pending}
              onClick={() => {
                close();
                run(
                  () => setQuotationArchivedAction(id, !archived),
                  archived ? "Orçamento restaurado." : "Orçamento arquivado."
                );
              }}
            >
              {archived ? <ArchiveRestore /> : <Archive />}
              {archived ? "Restaurar" : "Arquivar"}
            </MenuItem>
            {status === "DRAFT" ? (
              <>
                <MenuSeparator />
                <MenuItem destructive onClick={() => { close(); setConfirmDelete(true); }}>
                  <Trash2 /> Excluir
                </MenuItem>
              </>
            ) : null}
          </>
        )}
      </Menu>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          const result = await deleteQuotationAction(id);
          setConfirmDelete(false);
          if (!result.ok) {
            toast({ title: "Não foi possível excluir", description: result.error, tone: "error" });
            return;
          }
          toast({ title: "Rascunho excluído.", tone: "success" });
          router.refresh();
        }}
        title="Excluir rascunho?"
        description="O rascunho e seus itens serão removidos permanentemente."
        confirmLabel="Excluir"
        destructive
      />
    </>
  );
}
