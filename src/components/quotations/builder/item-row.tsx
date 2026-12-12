"use client";

import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { formatBRL, itemTotalCents, parseBRLToCents } from "@/lib/utils";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { MoneyInput } from "./money-input";
import type { BuilderItem } from "./types";

export function ItemRow({
  index,
  item,
  canMoveUp,
  canMoveDown,
  onChange,
  onRemove,
  onMove,
}: {
  index: number;
  item: BuilderItem;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onChange: (patch: Partial<BuilderItem>) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const total = itemTotalCents(item.quantity || "0", parseBRLToCents(item.unitPrice) ?? 0);

  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center gap-2">
        <span className="tabular flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[10px] font-semibold text-subtle">
          {index + 1}
        </span>
        <Input
          value={item.name}
          onChange={(event) => onChange({ name: event.target.value })}
          placeholder="Nome do item ou serviço"
          aria-label={`Nome do item ${index + 1}`}
          className="h-8 flex-1 text-xs font-medium"
        />
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Mover item para cima"
            disabled={!canMoveUp}
            onClick={() => onMove(-1)}
          >
            <ArrowUp className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Mover item para baixo"
            disabled={!canMoveDown}
            onClick={() => onMove(1)}
          >
            <ArrowDown className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Remover item"
            className="text-danger hover:bg-danger/10 hover:text-danger"
            onClick={onRemove}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <Textarea
        value={item.description}
        onChange={(event) => onChange({ description: event.target.value })}
        placeholder="Descrição opcional do item"
        aria-label={`Descrição do item ${index + 1}`}
        rows={2}
        className="min-h-14 text-xs"
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[90px_90px_1fr_auto] sm:items-center">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">Qtd.</span>
          <Input
            value={item.quantity}
            onChange={(event) => {
              const next = event.target.value;
              if (/^\d*[.,]?\d{0,3}$/.test(next)) onChange({ quantity: next });
            }}
            inputMode="decimal"
            placeholder="1"
            aria-label={`Quantidade do item ${index + 1}`}
            className="h-8 text-xs tabular"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">Unid.</span>
          <Input
            value={item.unit}
            onChange={(event) => onChange({ unit: event.target.value })}
            placeholder="un, h, m²"
            aria-label={`Unidade do item ${index + 1}`}
            className="h-8 text-xs"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">Valor unitário</span>
          <MoneyInput
            value={item.unitPrice}
            onChange={(value) => onChange({ unitPrice: value })}
            ariaLabel={`Valor unitário do item ${index + 1}`}
            className="h-8 text-xs tabular"
          />
        </div>
        <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end sm:gap-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-subtle">Total</span>
          <span className="tabular text-xs font-semibold text-foreground">{formatBRL(total)}</span>
        </div>
      </div>
    </div>
  );
}
