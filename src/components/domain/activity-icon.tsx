import type { QuotationEventType } from "@prisma/client";
import {
  Archive,
  ArchiveRestore,
  Ban,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FilePlus2,
  Link2,
  PencilLine,
  Send,
  XCircle,
} from "lucide-react";

const MAP: Record<QuotationEventType, { label: string; icon: typeof Clock }> = {
  CREATED: { label: "Orçamento criado", icon: FilePlus2 },
  UPDATED: { label: "Orçamento editado", icon: PencilLine },
  DUPLICATED: { label: "Orçamento duplicado", icon: Copy },
  SENT: { label: "Orçamento enviado", icon: Send },
  SHARED: { label: "Link de compartilhamento gerado", icon: Link2 },
  VIEWED: { label: "Orçamento visualizado pelo cliente", icon: Eye },
  APPROVED: { label: "Orçamento aprovado", icon: CheckCircle2 },
  REJECTED: { label: "Orçamento rejeitado", icon: XCircle },
  ARCHIVED: { label: "Orçamento arquivado", icon: Archive },
  UNARCHIVED: { label: "Orçamento restaurado", icon: ArchiveRestore },
  EXPIRED: { label: "Orçamento expirado", icon: Ban },
};

export function eventMeta(type: QuotationEventType) {
  return MAP[type];
}

export function ActivityIcon({ type }: { type: QuotationEventType }) {
  const entry = MAP[type];
  const Icon = entry.icon;
  const tone =
    type === "APPROVED"
      ? "text-success border-success/25 bg-success/10"
      : type === "REJECTED"
        ? "text-danger border-danger/25 bg-danger/10"
        : type === "EXPIRED"
          ? "text-warning border-warning/25 bg-warning/10"
          : "text-muted border-border bg-surface-2";

  return (
    <span
      className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${tone}`}
      aria-hidden
    >
      <Icon className="size-3.5" />
    </span>
  );
}
