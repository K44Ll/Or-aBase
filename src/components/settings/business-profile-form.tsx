"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { formatDocument, formatPhone } from "@/lib/utils";
import { updateBusinessProfileAction } from "@/server/actions/profile";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Values = {
  legalName: string;
  tradeName: string;
  email: string;
  phone: string;
  address: string;
  document: string;
  defaultValidityDays: number;
  defaultNotes: string;
  defaultTerms: string;
};

export function BusinessProfileForm({ initial }: { initial: Values }) {
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState(initial);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateBusinessProfileAction(values);
      if (!result.ok) {
        toast({ title: "Não foi possível salvar", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Perfil empresarial atualizado.", tone: "success" });
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Identidade da empresa</CardTitle>
          <CardDescription>Usada nos PDFs, na página pública e nos novos orçamentos.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 pt-3 sm:grid-cols-2">
          <Field label="Razão social" htmlFor="legalName">
            <Input
              id="legalName"
              value={values.legalName}
              onChange={(event) => set("legalName", event.target.value)}
              placeholder="Minha Empresa LTDA"
              maxLength={160}
            />
          </Field>
          <Field label="Nome fantasia" htmlFor="tradeName">
            <Input
              id="tradeName"
              value={values.tradeName}
              onChange={(event) => set("tradeName", event.target.value)}
              placeholder="Minha Empresa"
              maxLength={120}
            />
          </Field>
          <Field label="E-mail comercial" htmlFor="company-email">
            <Input
              id="company-email"
              type="email"
              value={values.email}
              onChange={(event) => set("email", event.target.value)}
              placeholder="contato@empresa.com.br"
              maxLength={160}
            />
          </Field>
          <Field label="Telefone" htmlFor="company-phone">
            <Input
              id="company-phone"
              value={values.phone}
              onChange={(event) => set("phone", formatPhone(event.target.value))}
              placeholder="(11) 99999-0000"
              inputMode="tel"
            />
          </Field>
          <Field label="CPF / CNPJ" htmlFor="company-document">
            <Input
              id="company-document"
              value={values.document}
              onChange={(event) => set("document", formatDocument(event.target.value))}
              placeholder="000.000.000-00"
              inputMode="numeric"
            />
          </Field>
          <Field label="Endereço" htmlFor="company-address">
            <Input
              id="company-address"
              value={values.address}
              onChange={(event) => set("address", event.target.value)}
              placeholder="Rua, número, cidade - UF"
              maxLength={300}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Padrões de orçamento</CardTitle>
          <CardDescription>Aplicados automaticamente ao criar novos orçamentos.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 pt-3">
          <Field label="Validade padrão (dias)" htmlFor="validityDays" className="sm:max-w-40">
            <Input
              id="validityDays"
              type="number"
              min={1}
              max={365}
              value={values.defaultValidityDays}
              onChange={(event) => set("defaultValidityDays", Math.max(1, Number(event.target.value) || 1))}
            />
          </Field>
          <Field label="Observações padrão" htmlFor="defaultNotes">
            <Textarea
              id="defaultNotes"
              value={values.defaultNotes}
              onChange={(event) => set("defaultNotes", event.target.value)}
              placeholder="Ex.: prazo de execução, forma de entrega..."
              rows={3}
              maxLength={4000}
            />
          </Field>
          <Field label="Condições comerciais padrão" htmlFor="defaultTerms">
            <Textarea
              id="defaultTerms"
              value={values.defaultTerms}
              onChange={(event) => set("defaultTerms", event.target.value)}
              placeholder="Ex.: 50% na aprovação, 50% na entrega."
              rows={3}
              maxLength={4000}
            />
          </Field>
        </CardContent>
      </Card>

      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        {pending ? "Salvando..." : "Salvar alterações"}
      </Button>
    </form>
  );
}
