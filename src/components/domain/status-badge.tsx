import { Badge } from "@/components/ui/badge";
import type { QuotationStatus } from "@prisma/client";

const MAP: Record<
  QuotationStatus,
  { label: string; tone: "neutral" | "primary" | "success" | "warning" | "danger" | "info" }
> = {
  DRAFT: { label: "Rascunho", tone: "neutral" },
  SENT: { label: "Enviado", tone: "info" },
  VIEWED: { label: "Visualizado", tone: "primary" },
  APPROVED: { label: "Aprovado", tone: "success" },
  REJECTED: { label: "Rejeitado", tone: "danger" },
  EXPIRED: { label: "Expirado", tone: "warning" },
};

export function StatusBadge({ status }: { status: QuotationStatus }) {
  const entry = MAP[status];
  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}

export function statusLabel(status: QuotationStatus) {
  return MAP[status].label;
}
