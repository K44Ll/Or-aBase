import { LogoWordmark } from "@/components/brand/logo";
import { buttonClasses } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-5 text-center">
      <LogoWordmark />
      <div className="flex flex-col gap-1">
        <p className="font-display text-4xl font-semibold tracking-tight text-primary">404</p>
        <h1 className="font-display text-lg font-semibold">Página não encontrada</h1>
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          O endereço não existe ou você não tem acesso a este conteúdo.
        </p>
      </div>
      <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "sm" })}>
        Ir para o painel
      </Link>
    </div>
  );
}
