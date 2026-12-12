"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { formatDocument, formatPhone } from "@/lib/utils";
import { createCustomerAction, updateCustomerAction } from "@/server/actions/customers";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type CustomerFormValues = {
  id?: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  document: string;
  address: string;
  notes: string;
};

export function CustomerForm({ initial }: { initial: CustomerFormValues }) {
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof CustomerFormValues>(key: K, value: CustomerFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!values.name.trim()) {
      setError("Informe o nome do cliente.");
      return;
    }

    const payload = {
      name: values.name,
      company: values.company,
      email: values.email,
      phone: values.phone,
      document: values.document,
      address: values.address,
      notes: values.notes,
    };

    startTransition(async () => {
      const result = initial.id
        ? await updateCustomerAction(initial.id, payload)
        : await createCustomerAction(payload);

      if (!result.ok) {
        setError(result.error);
        toast({ title: "Não foi possível salvar", description: result.error, tone: "error" });
        return;
      }

      toast({ title: initial.id ? "Cliente atualizado." : "Cliente criado.", tone: "success" });
      let id = initial.id;
      if (result.ok && "data" in result && result.data && typeof result.data === "object" && "id" in result.data) {
        id = String((result.data as { id: string }).id);
      }
      router.push(`/clientes/${id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-2xl flex-col gap-4">
      {error ? (
        <div role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
          {error}
        </div>
      ) : null}

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome" htmlFor="name" required className="sm:col-span-2">
            <Input
              id="name"
              value={values.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="Nome do contato"
              maxLength={120}
              required
            />
          </Field>
          <Field label="Empresa" htmlFor="company">
            <Input
              id="company"
              value={values.company}
              onChange={(event) => set("company", event.target.value)}
              placeholder="Nome da empresa (opcional)"
              maxLength={120}
            />
          </Field>
          <Field label="E-mail" htmlFor="email">
            <Input
              id="email"
              type="email"
              value={values.email}
              onChange={(event) => set("email", event.target.value)}
              placeholder="contato@empresa.com.br"
              maxLength={160}
            />
          </Field>
          <Field label="Telefone" htmlFor="phone">
            <Input
              id="phone"
              value={values.phone}
              onChange={(event) => set("phone", formatPhone(event.target.value))}
              placeholder="(11) 99999-0000"
              inputMode="tel"
            />
          </Field>
          <Field label="CPF / CNPJ" htmlFor="document">
            <Input
              id="document"
              value={values.document}
              onChange={(event) => set("document", formatDocument(event.target.value))}
              placeholder="000.000.000-00"
              inputMode="numeric"
            />
          </Field>
          <Field label="Endereço" htmlFor="address" className="sm:col-span-2">
            <Input
              id="address"
              value={values.address}
              onChange={(event) => set("address", event.target.value)}
              placeholder="Rua, número, cidade - UF"
              maxLength={300}
            />
          </Field>
          <Field label="Observações" htmlFor="notes" className="sm:col-span-2">
            <Textarea
              id="notes"
              value={values.notes}
              onChange={(event) => set("notes", event.target.value)}
              placeholder="Anotações internas sobre o cliente..."
              maxLength={2000}
              rows={3}
            />
          </Field>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {pending ? "Salvando..." : initial.id ? "Salvar alterações" : "Criar cliente"}
        </Button>
        <Link
          href={initial.id ? `/clientes/${initial.id}` : "/clientes"}
          className="inline-flex h-9.5 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Cancelar
        </Link>
      </div>
    </form>
  );
}
