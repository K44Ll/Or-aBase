"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatBRL } from "@/lib/utils";
import { Loader2, Save } from "lucide-react";

export function TotalsPanel({
  subtotalCents,
  discountCents,
  additionCents,
  totalCents,
  itemsCount,
  pending,
  mode,
}: {
  subtotalCents: number;
  discountCents: number;
  additionCents: number;
  totalCents: number;
  itemsCount: number;
  pending: boolean;
  mode: "create" | "edit";
}) {
  return (
    <Card className="shadow-md">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold">Resumo</h2>
          <span className="text-[11px] text-subtle">
            {itemsCount} {itemsCount === 1 ? "item" : "itens"}
          </span>
        </div>

        <dl className="flex flex-col gap-1.5 text-xs">
          <div className="flex items-center justify-between text-muted">
            <dt>Subtotal</dt>
            <dd className="tabular text-foreground">{formatBRL(subtotalCents)}</dd>
          </div>
          <div className="flex items-center justify-between text-muted">
            <dt>Desconto</dt>
            <dd className="tabular text-foreground">
              {discountCents > 0 ? `− ${formatBRL(discountCents)}` : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between text-muted">
            <dt>Acréscimo</dt>
            <dd className="tabular text-foreground">
              {additionCents > 0 ? `+ ${formatBRL(additionCents)}` : "—"}
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <span className="text-xs font-medium text-muted">Total</span>
          <span className="tabular font-display text-xl font-semibold text-primary">
            {formatBRL(totalCents)}
          </span>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {pending
              ? "Salvando..."
              : mode === "create"
                ? "Salvar rascunho"
                : "Salvar alterações"}
          </Button>
          <p className="text-center text-[11px] leading-relaxed text-subtle">
            O orçamento fica salvo como rascunho até ser compartilhado com o cliente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
