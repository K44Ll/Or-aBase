import { LogoWordmark } from "@/components/brand/logo";
import { FileCheck2, Link2, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  {
    icon: FileCheck2,
    title: "Orçamentos que passam confiança",
    description: "Propostas organizadas, com cálculo automático e PDF profissional.",
  },
  {
    icon: Link2,
    title: "Aprovação por link",
    description: "Seu cliente aprova ou recusa sem precisar criar conta.",
  },
  {
    icon: ShieldCheck,
    title: "Seus dados isolados",
    description: "Cada conta enxerga apenas os próprios clientes e orçamentos.",
  },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-10 lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 15%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 42%), radial-gradient(circle at 85% 85%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 45%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(var(--fg) 1px, transparent 1px), linear-gradient(90deg, var(--fg) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative">
          <LogoWordmark />
        </div>

        <div className="relative flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
              <Sparkles className="size-3" /> Seus orçamentos, organizados
            </span>
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-foreground">
              Propostas profissionais,
              <br />
              do rascunho à aprovação.
            </h1>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              O OrçaBase centraliza clientes, orçamentos, compartilhamento e
              acompanhamento comercial em um fluxo só.
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {features.map((feature) => (
              <li key={feature.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-primary">
                  <feature.icon className="size-4" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-foreground">{feature.title}</span>
                  <span className="text-xs leading-relaxed text-muted">{feature.description}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[11px] text-subtle">
          © OrçaBase · Feito para o mercado brasileiro
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <LogoWordmark />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
