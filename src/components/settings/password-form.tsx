"use client";

import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { KeyRound } from "lucide-react";
import { useState } from "react";

export function PasswordForm() {
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (next.length < 8) {
      toast({ title: "Senha curta", description: "Use pelo menos 8 caracteres.", tone: "error" });
      return;
    }
    if (next !== confirm) {
      toast({ title: "As senhas não coincidem.", tone: "error" });
      return;
    }
    setPending(true);
    const { error } = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: true,
    });
    setPending(false);
    if (error) {
      toast({
        title: "Não foi possível alterar",
        description: error.message ?? "Verifique sua senha atual.",
        tone: "error",
      });
      return;
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    toast({ title: "Senha alterada.", tone: "success" });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Senha</CardTitle>
        <CardDescription>Altere sua senha. Outras sessões serão encerradas.</CardDescription>
      </CardHeader>
      <CardContent className="pt-3">
        <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:max-w-sm">
          <Field label="Senha atual" htmlFor="current-password">
            <PasswordInput
              id="current-password"
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              required
            />
          </Field>
          <Field label="Nova senha" htmlFor="new-password" hint="Mínimo de 8 caracteres.">
            <PasswordInput
              id="new-password"
              autoComplete="new-password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
              minLength={8}
              required
            />
          </Field>
          <Field label="Confirmar nova senha" htmlFor="confirm-password">
            <PasswordInput
              id="confirm-password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              required
            />
          </Field>
          <Button type="submit" disabled={pending} className="w-fit">
            <KeyRound className="size-4" />
            {pending ? "Alterando..." : "Alterar senha"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
