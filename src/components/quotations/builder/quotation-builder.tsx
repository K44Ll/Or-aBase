"use client";

import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { formatBRL, itemTotalCents, parseBRLToCents } from "@/lib/utils";
import {
  createQuotationAction,
  updateQuotationAction,
} from "@/server/actions/quotations";
import { AlertTriangle, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { ItemRow } from "./item-row";
import { MoneyInput } from "./money-input";
import { TotalsPanel } from "./totals-panel";
import {
  createEmptyItem,
  type BuilderCustomer,
  type BuilderDefaults,
  type BuilderInitial,
  type BuilderItem,
} from "./types";

export function QuotationBuilder({
  mode,
  customers,
  defaults,
  initial,
}: {
  mode: "create" | "edit";
  customers: BuilderCustomer[];
  defaults: BuilderDefaults;
  initial: BuilderInitial;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const [customerId, setCustomerId] = useState(initial.customerId);
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [issueDate, setIssueDate] = useState(initial.issueDate);
  const [validUntil, setValidUntil] = useState(initial.validUntil);
  const [notes, setNotes] = useState(initial.notes);
  const [terms, setTerms] = useState(initial.terms);
  const [discount, setDiscount] = useState(
    initial.discountCents ? formatBRL(initial.discountCents).replace("R$", "").trim() : ""
  );
  const [addition, setAddition] = useState(
    initial.additionCents ? formatBRL(initial.additionCents).replace("R$", "").trim() : ""
  );
  const [items, setItems] = useState<BuilderItem[]>(
    initial.items.length > 0 ? initial.items : [createEmptyItem()]
  );
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const discountCents = parseBRLToCents(discount) ?? 0;
  const additionCents = parseBRLToCents(addition) ?? 0;

  const totals = useMemo(() => {
    const itemTotals = items.map((item) =>
      itemTotalCents(item.quantity || "0", parseBRLToCents(item.unitPrice) ?? 0)
    );
    const subtotalCents = itemTotals.reduce((sum, value) => sum + value, 0);
    const totalCents = Math.max(0, subtotalCents - discountCents + additionCents);
    return { itemTotals, subtotalCents, totalCents };
  }, [items, discountCents, additionCents]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function updateItem(key: string, patch: Partial<BuilderItem>) {
    setDirty(true);
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item))
    );
  }

  function moveItem(index: number, direction: -1 | 1) {
    setDirty(true);
    setItems((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function validate(): string | null {
    if (!customerId) return "Selecione um cliente.";
    if (!title.trim()) return "Informe um título para o orçamento.";
    if (!issueDate) return "Informe a data de emissão.";
    const validItems = items.filter((item) => item.name.trim());
    if (validItems.length === 0) return "Adicione pelo menos um item com nome.";
    for (const item of validItems) {
      if ((parseBRLToCents(item.unitPrice) ?? 0) <= 0) {
        return `Defina um valor unitário para "${item.name}".`;
      }
      const quantity = Number((item.quantity || "0").replace(",", "."));
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return `Quantidade inválida em "${item.name}".`;
      }
    }
    if (validUntil && validUntil < issueDate) {
      return "A validade não pode ser anterior à emissão.";
    }
    return null;
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload = {
      id: initial.id,
      customerId,
      title: title.trim(),
      description,
      issueDate,
      validUntil,
      notes,
      terms,
      discountCents,
      additionCents,
      items: items
        .filter((item) => item.name.trim())
        .map((item) => ({
          id: item.id,
          name: item.name.trim(),
          description: item.description,
          unit: item.unit,
          quantity: item.quantity || "1",
          unitPriceCents: parseBRLToCents(item.unitPrice) ?? 0,
        })),
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createQuotationAction(payload)
          : await updateQuotationAction(payload);
      if (!result.ok) {
        setError(result.error);
        toast({ title: "Não foi possível salvar", description: result.error, tone: "error" });
        return;
      }
      setDirty(false);
      toast({ title: "Orçamento salvo.", tone: "success" });
      router.push(`/orcamentos/${result.data.id}`);
      router.refresh();
    });
  }

  const hasCustomers = customers.length > 0;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 px-5 pb-10 md:px-8 xl:grid xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
      <div className="flex min-w-0 flex-col gap-4">
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
          >
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            {error}
          </div>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Dados do orçamento</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Cliente" htmlFor="customerId" required>
                {hasCustomers ? (
                  <Select
                    id="customerId"
                    value={customerId}
                    onChange={(event) => { setCustomerId(event.target.value); setDirty(true); }}
                  >
                    <option value="">Selecione um cliente...</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name}
                        {customer.company ? ` · ${customer.company}` : ""}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <div className="flex flex-col gap-2 rounded-md border border-dashed border-border-strong p-3 text-xs text-muted">
                    Você ainda não tem clientes cadastrados.
                    <Link href="/clientes/novo" className={buttonClasses({ variant: "outline", size: "sm", className: "w-fit" })}>
                      Cadastrar cliente
                    </Link>
                  </div>
                )}
              </Field>
              <Field label="Título" htmlFor="title" required>
                <Input
                  id="title"
                  value={title}
                  onChange={(event) => { setTitle(event.target.value); setDirty(true); }}
                  placeholder="Ex.: Projeto de identidade visual"
                  maxLength={160}
                />
              </Field>
            </div>
            <Field label="Descrição" htmlFor="description" hint="Contexto breve da proposta.">
              <Textarea
                id="description"
                value={description}
                onChange={(event) => { setDescription(event.target.value); setDirty(true); }}
                placeholder="Descreva o escopo do trabalho..."
                rows={3}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Data de emissão" htmlFor="issueDate" required>
                <Input
                  id="issueDate"
                  type="date"
                  value={issueDate}
                  onChange={(event) => { setIssueDate(event.target.value); setDirty(true); }}
                />
              </Field>
              <Field
                label="Válido até"
                htmlFor="validUntil"
                hint={`Padrão da empresa: ${defaults.validityDays} dias.`}
              >
                <Input
                  id="validUntil"
                  type="date"
                  value={validUntil}
                  min={issueDate}
                  onChange={(event) => { setValidUntil(event.target.value); setDirty(true); }}
                />
              </Field>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Itens</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setItems((current) => [...current, createEmptyItem()]); setDirty(true); }}
            >
              <Plus className="size-3.5" /> Adicionar item
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {items.length === 0 ? (
              <p className="rounded-md border border-dashed border-border-strong p-4 text-center text-xs text-muted">
                Nenhum item ainda. Adicione o primeiro item do orçamento.
              </p>
            ) : (
              items.map((item, index) => (
                <ItemRow
                  key={item.key}
                  index={index}
                  item={item}
                  canMoveUp={index > 0}
                  canMoveDown={index < items.length - 1}
                  onChange={(patch) => updateItem(item.key, patch)}
                  onRemove={() => {
                    setDirty(true);
                    setItems((current) => current.filter((entry) => entry.key !== item.key));
                  }}
                  onMove={(direction) => moveItem(index, direction)}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ajustes e condições</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Desconto (R$)" htmlFor="discount">
                <MoneyInput
                  id="discount"
                  value={discount}
                  onChange={(value) => { setDiscount(value); setDirty(true); }}
                  ariaInvalid={discountCents > totals.subtotalCents + additionCents}
                />
              </Field>
              <Field label="Acréscimo (R$)" htmlFor="addition">
                <MoneyInput
                  id="addition"
                  value={addition}
                  onChange={(value) => { setAddition(value); setDirty(true); }}
                />
              </Field>
            </div>
            {discountCents > totals.subtotalCents + additionCents ? (
              <p className="text-xs text-danger" role="alert">
                O desconto não pode ser maior que o subtotal.
              </p>
            ) : null}
            <Field label="Observações" htmlFor="notes" hint="Aparecem no PDF e na página pública.">
              <Textarea
                id="notes"
                value={notes}
                onChange={(event) => { setNotes(event.target.value); setDirty(true); }}
                placeholder="Ex.: prazo de execução, forma de entrega..."
                rows={3}
              />
            </Field>
            <Field label="Condições comerciais" htmlFor="terms" hint="Ex.: 50% na aprovação, 50% na entrega.">
              <Textarea
                id="terms"
                value={terms}
                onChange={(event) => { setTerms(event.target.value); setDirty(true); }}
                placeholder="Formas de pagamento, prazos, garantias..."
                rows={3}
              />
            </Field>
          </CardContent>
        </Card>

        <div className="flex items-center gap-2">
          <Link
            href={initial.id ? `/orcamentos/${initial.id}` : "/orcamentos"}
            className={buttonClasses({ variant: "ghost", size: "md" })}
          >
            Cancelar
          </Link>
        </div>
      </div>

      <div className="xl:sticky xl:top-6">
        <TotalsPanel
          subtotalCents={totals.subtotalCents}
          discountCents={discountCents}
          additionCents={additionCents}
          totalCents={totals.totalCents}
          itemsCount={items.filter((item) => item.name.trim()).length}
          pending={pending}
          mode={mode}
        />
      </div>
    </form>
  );
}
