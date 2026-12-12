import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ------------------------------------------------------------------ */
/* Money (always integer cents)                                        */
/* ------------------------------------------------------------------ */

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(cents: number): string {
  return brl.format((cents ?? 0) / 100);
}

/** Money for editable inputs, without the currency symbol. */
export function formatBRLInput(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((cents ?? 0) / 100);
}

/**
 * Parses a pt-BR money input ("1.234,56", "1234,56", "1234.56", "R$ 10")
 * into integer cents. Returns null when the input is not a valid amount.
 */
export function parseBRLToCents(input: string): number | null {
  const cleaned = input
    .replace(/[R$\s]/g, "")
    .replace(/[^\d.,-]/g, "");
  if (!cleaned) return null;

  const negative = cleaned.startsWith("-");
  const digits = cleaned.replace(/-/g, "");

  let normalized: string;
  if (digits.includes(",")) {
    // pt-BR: "." is thousands, "," is decimal
    normalized = digits.replace(/\./g, "").replace(",", ".");
  } else {
    // Only dots: treat the last group of 1-2 digits as decimals when it
    // looks like one ("1234.5"), otherwise as thousands ("1.234").
    const parts = digits.split(".");
    if (parts.length > 1 && parts[parts.length - 1].length <= 2) {
      normalized = parts.slice(0, -1).join("") + "." + parts[parts.length - 1];
    } else {
      normalized = digits.replace(/\./g, "");
    }
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return Math.round((negative ? -value : value) * 100);
}

/**
 * Item total in cents. Quantity has at most 3 decimals; the result is
 * rounded half-up to the nearest cent (documented rule in docs/DECISIONS.md).
 */
export function itemTotalCents(quantity: string | number, unitPriceCents: number): number {
  const qty = typeof quantity === "number" ? quantity : Number(quantity.replace(",", "."));
  if (!Number.isFinite(qty)) return 0;
  return Math.round(qty * unitPriceCents);
}

export function formatQuantity(quantity: string | number): string {
  const value = typeof quantity === "number" ? quantity : Number(String(quantity).replace(",", "."));
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(value);
}

/* ------------------------------------------------------------------ */
/* Dates (America/Sao_Paulo, DD/MM/YYYY)                                */
/* ------------------------------------------------------------------ */

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d);
}

export function toDateInputValue(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  // yyyy-MM-dd in local time
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/* ------------------------------------------------------------------ */
/* Brazilian documents & phone                                        */
/* ------------------------------------------------------------------ */

export function formatDocument(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digits.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
