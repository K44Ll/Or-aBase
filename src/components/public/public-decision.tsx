"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { respondPublicQuotationAction } from "@/server/actions/public";
import { CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function PublicDecision({ token }: { token: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED" | null>(null);

  const approving = decision === "APPROVED";

  return (
    <>
      <div className="flex flex-col gap-3 rounded-xl border border-[#DDE5DE] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-[#16211B]">Tudo certo com esta proposta?</h2>
          <p className="text-xs text-[#5D6B61]">
            Sua resposta é registrada imediatamente para o remetente.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setDecision("REJECTED")}>
            <XCircle className="size-4" /> Recusar
          </Button>
          <Button onClick={() => setDecision("APPROVED")}>
            <CheckCircle2 className="size-4" /> Aprovar
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={decision !== null}
        onClose={() => setDecision(null)}
        onConfirm={async () => {
          if (!decision) return;
          const result = await respondPublicQuotationAction(token, decision);
          setDecision(null);
          if (!result.ok) {
            toast({ title: "Não foi possível responder", description: result.error, tone: "error" });
            return;
          }
          toast({
            title: approving ? "Orçamento aprovado." : "Orçamento recusado.",
            description: "O remetente foi informado pela plataforma.",
            tone: approving ? "success" : "info",
          });
          router.refresh();
        }}
        title={approving ? "Aprovar este orçamento?" : "Recusar este orçamento?"}
        description={
          approving
            ? "Confirme para registrar sua aprovação."
            : "Confirme para registrar a recusa. Você pode conversar com o remetente antes de decidir."
        }
        confirmLabel={approving ? "Sim, aprovar" : "Sim, recusar"}
        destructive={!approving}
      />
    </>
  );
}
