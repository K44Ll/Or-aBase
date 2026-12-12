"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Menu, MenuItem } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import {
  duplicateQuotationAction,
  revokeShareTokenAction,
  setQuotationArchivedAction,
  shareQuotationAction,
} from "@/server/actions/quotations";
import {
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  Download,
  Link2,
  Mail,
  MessageCircle,
  MoreHorizontal,
  PencilLine,
  Share2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

export function QuotationActions({
  id,
  number,
  title,
  status,
  archived,
  activeToken,
}: {
  id: string;
  number: number;
  title: string;
  status: string;
  archived: boolean;
  activeToken: { id: string; token: string } | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [shareOpen, setShareOpen] = useState(false);
  const [token, setToken] = useState(activeToken);
  const [copied, setCopied] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  const shareUrl = useMemo(() => {
    if (!token) return "";
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    return `${origin}/p/${token.token}`;
  }, [token]);

  const message = `Olá! Segue o orçamento #${number} - ${title}. Você pode visualizar, baixar o PDF e responder por aqui: ${shareUrl}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({ title: "Link copiado.", tone: "success" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Não foi possível copiar", description: "Copie o link manualmente.", tone: "error" });
    }
  }

  function generateLink() {
    startTransition(async () => {
      const result = await shareQuotationAction(id);
      if (!result.ok) {
        toast({ title: "Não foi possível gerar o link", description: result.error, tone: "error" });
        return;
      }
      setToken({ id: "", token: result.data.token });
      toast({
        title: "Link gerado.",
        description: "O orçamento foi marcado como enviado.",
        tone: "success",
      });
      router.refresh();
    });
  }

  function run(fn: () => Promise<{ ok: boolean; error?: string; data?: { id: string } }>, success: string) {
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) {
        toast({ title: "Não foi possível concluir", description: result.error, tone: "error" });
        return;
      }
      toast({ title: success, tone: "success" });
      if (result.data?.id) router.push(`/orcamentos/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "DRAFT" ? (
        <Link
          href={`/orcamentos/${id}/editar`}
          className="inline-flex h-9.5 items-center justify-center gap-2 rounded-md border border-border bg-surface-2 px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-3"
        >
          <PencilLine className="size-4" /> Editar
        </Link>
      ) : null}

      <Button onClick={() => setShareOpen(true)}>
        <Share2 className="size-4" /> Compartilhar
      </Button>

      <Menu
        trigger={<MoreHorizontal className="size-4" />}
        label="Mais ações do orçamento"
      >
        {(close) => (
          <>
            <MenuItem
              onClick={() => {
                close();
                const anchor = document.createElement("a");
                anchor.href = `/api/quotations/${id}/pdf`;
                anchor.target = "_blank";
                anchor.rel = "noopener";
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
              }}
            >
              <Download /> Baixar PDF
            </MenuItem>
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
          </>
        )}
      </Menu>

      <Dialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Compartilhar orçamento"
        description="Envie o link para o cliente visualizar e responder sem criar conta."
      >
        {shareOpen ? (
        <div className="flex flex-col gap-4">
          {token ? (
            <>
              <div className="flex items-center gap-2">
                <Input readOnly value={shareUrl} aria-label="Link público do orçamento" onFocus={(e) => e.currentTarget.select()} />
                <Button variant="secondary" size="icon" onClick={copyLink} aria-label="Copiar link">
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-3 text-xs font-medium transition-colors hover:bg-surface-3"
                >
                  <MessageCircle className="size-3.5" /> WhatsApp
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(`Orçamento #${number} - ${title}`)}&body=${encodeURIComponent(message)}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-3 text-xs font-medium transition-colors hover:bg-surface-3"
                >
                  <Mail className="size-3.5" /> E-mail
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmRevoke(true)}
                  className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-danger transition-colors hover:bg-danger/10"
                >
                  <XCircle className="size-3.5" /> Revogar link
                </button>
              </div>
              <p className="text-[11px] leading-relaxed text-subtle">
                Qualquer pessoa com este link pode visualizar o orçamento. Revogue o link para
                bloquear o acesso.
              </p>
            </>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-muted">
                Gere um link seguro e exclusivo. Ao compartilhar, o orçamento deixa de ser
                rascunho e passa a aguardar a resposta do cliente.
              </p>
              <Button onClick={generateLink} disabled={pending}>
                <Link2 className="size-4" />
                {pending ? "Gerando..." : "Gerar link de compartilhamento"}
              </Button>
            </>
          )}
        </div>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={confirmRevoke}
        onClose={() => setConfirmRevoke(false)}
        onConfirm={async () => {
          if (!token) return;
          if (!token.id) {
            setConfirmRevoke(false);
            setToken(null);
            return;
          }
          const result = await revokeShareTokenAction(id, token.id);
          setConfirmRevoke(false);
          if (!result.ok) {
            toast({ title: "Não foi possível revogar", description: result.error, tone: "error" });
            return;
          }
          setToken(null);
          toast({ title: "Link revogado.", tone: "success" });
          router.refresh();
        }}
        title="Revogar link público?"
        description="O cliente não conseguirá mais abrir o orçamento por este link."
        confirmLabel="Revogar"
        destructive
      />
    </div>
  );
}
