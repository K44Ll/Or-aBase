"use client";

import { Input } from "@/components/ui/input";
import { parseBRLToCents } from "@/lib/utils";
import { useState } from "react";

function toDisplay(value: string): string {
  if (!value.trim()) return "";
  const cents = parseBRLToCents(value);
  if (cents === null) return value;
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function MoneyInput({
  id,
  name,
  value,
  onChange,
  placeholder = "0,00",
  className,
  ariaInvalid,
  ariaLabel,
}: {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaInvalid?: boolean;
  ariaLabel?: string;
}) {
  const [raw, setRaw] = useState(value);

  return (
    <Input
      id={id}
      name={name}
      inputMode="decimal"
      autoComplete="off"
      placeholder={placeholder}
      value={raw}
      aria-invalid={ariaInvalid || undefined}
      aria-label={ariaLabel}
      className={className}
      onChange={(event) => {
        const next = event.target.value;
        if (/[^\d.,\s-]/.test(next)) return;
        setRaw(next);
        onChange(next);
      }}
      onBlur={() => {
        const formatted = toDisplay(raw);
        setRaw(formatted);
        onChange(formatted);
      }}
    />
  );
}
