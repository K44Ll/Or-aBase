"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full border border-danger/25 bg-danger/10 text-danger">
        <AlertTriangle className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-lg font-semibold">Algo deu errado</h1>
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Não foi possível carregar esta página. Tente novamente; se o problema continuar,
          volte ao painel.
        </p>
        {error.digest ? (
          <span className="text-[10px] text-subtle">Código: {error.digest}</span>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={reset}>
          Tentar novamente
        </Button>
        <Link
          href="/dashboard"
          className="inline-flex h-9.5 items-center rounded-md px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          Ir para o painel
        </Link>
      </div>
    </div>
  );
}
