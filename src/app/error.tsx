"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";

export default function GlobalError({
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
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <AlertTriangle className="size-7 text-danger" />
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-lg font-semibold">Algo deu errado</h1>
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Ocorreu um erro inesperado ao carregar o OrçaBase.
        </p>
      </div>
      <Button variant="secondary" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  );
}
