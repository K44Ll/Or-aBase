import { LogoWordmark } from "@/components/brand/logo";
import { ThemeSwatch } from "@/components/theme/theme-swatch";
import { buttonClasses } from "@/components/ui/button";
import { PLAN_DEFINITIONS } from "@/lib/plans";
import { THEMES } from "@/lib/themes";
import { formatBRL } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  FileText,
  History,
  Link2,
  Palette,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";

const FEATURES = [
  {
    icon: FileText,
    title: "Orçamentos com cálculo automático",
    description:
      "Itens, quantidades, descontos e acréscimos calculados em centavos, sem erro de arredondamento.",
  },
  {
    icon: BadgeCheck,
    title: "PDFs profissionais",
    description:
      "Documentos comerciais com a identidade da sua empresa, prontos para enviar ao cliente.",
  },
  {
    icon: Link2,
    title: "Link público com aprovação",
    description:
      "Seu cliente visualiza, baixa o PDF e aprova ou recusa sem criar conta.",
  },
  {
    icon: Users,
    title: "Clientes integrados",
    description:
      "Base de contatos vinculada ao histórico de orçamentos de cada cliente.",
  },
  {
    icon: History,
    title: "Histórico completo",
    description:
      "Cada criação, envio, visualização e resposta registrada no timeline do orçamento.",
  },
  {
    icon: Palette,
    title: "10 temas completos",
    description:
      "Da estética dark ao Tokyo Night: a interface inteira muda, não só a cor de fundo.",
  },
];

const STEPS = [
  {
    title: "Configure sua empresa",
    description: "Logo, contato e condições padrão aparecem automaticamente nas propostas.",
  },
  {
    title: "Monte o orçamento",
    description: "Cliente, itens, validade e observações. Os totais são conferidos no servidor.",
  },
  {
    title: "Compartilhe e acompanhe",
    description: "Envie o link público e veja quando o cliente visualiza, aprova ou recusa.",
  },
];

function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <div
        aria-hidden
        className="absolute -inset-x-10 -top-10 bottom-0 rounded-[32px] bg-[radial-gradient(60%_60%_at_50%_20%,color-mix(in_srgb,var(--primary)_16%,transparent),transparent_70%)] blur-2xl"
      />
      <div className="relative overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
        <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
          <span className="size-2 rounded-full bg-danger/60" />
          <span className="size-2 rounded-full bg-warning/60" />
          <span className="size-2 rounded-full bg-success/60" />
          <span className="ml-3 h-5 flex-1 max-w-56 rounded-sm border border-border bg-surface-2" />
        </div>
        <div className="grid grid-cols-[130px_1fr] sm:grid-cols-[170px_1fr]">
          <div className="hidden flex-col gap-2 border-r border-border bg-sidebar p-3 sm:flex">
            <div className="flex items-center gap-1.5 pb-2">
              <span className="size-4 rounded-[5px] border border-primary/40 bg-primary/15" />
              <span className="h-1.5 w-14 rounded-full bg-[var(--fg-2)]" />
            </div>
            {[true, false, false, false].map((active, index) => (
              <div
                key={index}
                className={`flex items-center gap-1.5 rounded px-1.5 py-1 ${active ? "bg-primary/10" : ""}`}
              >
                <span className={`size-2.5 rounded-sm ${active ? "bg-primary" : "bg-[var(--fg-3)]"}`} />
                <span className={`h-1 rounded-full ${active ? "w-12 bg-primary/70" : "w-10 bg-[var(--fg-3)]"}`} />
              </div>
            ))}
            <div className="mt-auto flex items-center gap-1.5 rounded border border-border p-1.5">
              <span className="size-4 rounded-full bg-primary/20" />
              <span className="h-1 w-10 rounded-full bg-[var(--fg-3)]" />
            </div>
          </div>
          <div className="flex flex-col gap-3 p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="h-2 w-24 rounded-full bg-[var(--fg)]" />
                <span className="h-1 w-32 rounded-full bg-[var(--fg-3)]" />
              </div>
              <span className="h-6 w-24 rounded-md bg-primary" />
            </div>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {[
                { accent: true, width: "w-16" },
                { accent: false, width: "w-12" },
                { accent: false, width: "w-14" },
                { accent: false, width: "w-10" },
              ].map((card, index) => (
                <div
                  key={index}
                  className={`flex flex-col gap-1.5 rounded-md border p-2 ${card.accent ? "border-primary/30 bg-primary/[0.06]" : "border-border bg-surface-2/40"}`}
                >
                  <span className="h-1 w-8 rounded-full bg-[var(--fg-3)]" />
                  <span className={`h-2 rounded-full ${card.width} ${card.accent ? "bg-primary" : "bg-[var(--fg-2)]"}`} />
                </div>
              ))}
            </div>
            <div className="grid gap-2 lg:grid-cols-[1.4fr_1fr]">
              <div className="flex h-24 items-end gap-1.5 rounded-md border border-border p-2.5">
                {[35, 55, 40, 70, 52, 85, 62].map((height, index) => (
                  <span
                    key={index}
                    className={`flex-1 rounded-t-sm ${index === 5 ? "bg-primary" : "bg-primary/25"}`}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
              <div className="flex flex-col gap-1.5 rounded-md border border-border p-2.5">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-1.5">
                    <span className="size-3 rounded-full bg-[var(--surface-3)]" />
                    <span className="h-1 flex-1 rounded-full bg-[var(--fg-3)]" />
                    <span className="h-1.5 w-6 rounded-full bg-primary/40" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-5">
          <LogoWordmark />
          <nav className="hidden items-center gap-5 text-xs font-medium text-muted md:flex" aria-label="Seções">
            <a href="#recursos" className="hover:text-foreground">Recursos</a>
            <a href="#como-funciona" className="hover:text-foreground">Como funciona</a>
            <a href="#temas" className="hover:text-foreground">Temas</a>
            <a href="#planos" className="hover:text-foreground">Planos</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
              Entrar
            </Link>
            <Link href="/cadastro" className={buttonClasses({ size: "sm" })}>
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-col">
        {/* Hero */}
        <section className="relative overflow-hidden px-5 pb-16 pt-14 sm:pt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "linear-gradient(var(--fg) 1px, transparent 1px), linear-gradient(90deg, var(--fg) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(70% 60% at 50% 0%, black, transparent)",
              WebkitMaskImage: "radial-gradient(70% 60% at 50% 0%, black, transparent)",
            }}
          />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-10">
            <div className="flex max-w-2xl flex-col items-center gap-5 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
                <span className="size-1.5 rounded-full bg-primary" />
                Feito para o mercado brasileiro
              </span>
              <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
                Seus orçamentos,
                <br />
                <span className="text-primary">organizados.</span>
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                Crie propostas profissionais, compartilhe por link e saiba na hora quando o
                cliente aprova. Clientes, valores e histórico em um só lugar.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link href="/cadastro" className={buttonClasses({ size: "lg" })}>
                  Começar grátis <ArrowRight className="size-4" />
                </Link>
                <Link href="/login" className={buttonClasses({ variant: "outline", size: "lg" })}>
                  Já tenho conta
                </Link>
              </div>
              <span className="text-[11px] text-subtle">
                Sem cartão de crédito · Leva menos de um minuto
              </span>
            </div>
            <HeroPreview />
          </div>
        </section>

        {/* Features */}
        <section id="recursos" className="border-t border-border px-5 py-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
            <div className="flex max-w-xl flex-col gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-primary">Recursos</span>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Tudo o que uma proposta comercial precisa
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Sem planilhas, sem documentos improvisados. Um fluxo único do rascunho à resposta
                do cliente.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong"
                >
                  <span className="flex size-9 items-center justify-center rounded-md border border-primary/20 bg-primary/10 text-primary">
                    <feature.icon className="size-4" />
                  </span>
                  <h3 className="mt-1 font-display text-sm font-semibold">{feature.title}</h3>
                  <p className="text-xs leading-relaxed text-muted">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="como-funciona" className="border-t border-border px-5 py-16">
          <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-primary">Como funciona</span>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Do cadastro à aprovação em três passos
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                O OrçaBase cuida do fluxo comercial para você focar no trabalho que gera valor.
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1">
                  <Wallet className="size-3 text-primary" /> Valores em centavos
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1">
                  <ShieldCheck className="size-3 text-primary" /> Dados isolados por conta
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1">
                  <CalendarClock className="size-3 text-primary" /> Controle de validade
                </span>
              </div>
            </div>
            <ol className="flex flex-col gap-3">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-start gap-4 rounded-lg border border-border bg-surface p-4"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 font-display text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-sm font-semibold">{step.title}</h3>
                    <p className="text-xs leading-relaxed text-muted">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Themes */}
        <section id="temas" className="border-t border-border px-5 py-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
            <div className="flex max-w-xl flex-col gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-primary">Temas</span>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Sua interface, seu jeito
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Dez temas completos que mudam a interface inteira — sidebar, tabelas, gráficos,
                formulários e estados.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {THEMES.map((theme) => (
                <div key={theme.id} className="flex flex-col gap-1.5 rounded-lg border border-border p-2">
                  <ThemeSwatch themeId={theme.id} />
                  <span className="px-1 text-[10px] font-medium text-muted">{theme.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="planos" className="border-t border-border px-5 py-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
            <div className="flex max-w-xl flex-col gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-primary">Planos</span>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Comece grátis, cresça quando precisar
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Preços de referência. A cobrança ainda não está disponível nesta versão.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {PLAN_DEFINITIONS.map((plan) => {
                const isFree = plan.priceCents === 0;
                return (
                  <article
                    key={plan.id}
                    className={`flex flex-col gap-4 rounded-lg border p-5 ${isFree ? "border-primary/40 bg-primary/[0.04]" : "border-border bg-surface"}`}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-semibold">{plan.name}</h3>
                        {isFree ? (
                          <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                            Disponível
                          </span>
                        ) : (
                          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-subtle">
                            Em breve
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted">{plan.tagline}</p>
                      <p className="mt-1 font-display text-2xl font-semibold tracking-tight">
                        {plan.priceCents === 0 ? "Grátis" : formatBRL(plan.priceCents)}
                        {plan.priceCents > 0 ? (
                          <span className="text-xs font-normal text-subtle">/mês</span>
                        ) : null}
                      </p>
                    </div>
                    <ul className="flex flex-1 flex-col gap-1.5 text-xs text-muted">
                      {plan.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-center gap-1.5">
                          <Check className="size-3.5 shrink-0 text-primary" /> {highlight}
                        </li>
                      ))}
                    </ul>
                    {isFree ? (
                      <Link href="/cadastro" className={buttonClasses({ size: "sm", className: "w-full" })}>
                        Começar grátis
                      </Link>
                    ) : (
                      <span
                        aria-disabled
                        className={buttonClasses({ variant: "outline", size: "sm", className: "w-full cursor-not-allowed opacity-60" })}
                      >
                        Indisponível no momento
                      </span>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-5 pb-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 overflow-hidden rounded-xl border border-primary/25 bg-[radial-gradient(80%_120%_at_50%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent)] px-6 py-12 text-center">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Pronto para organizar suas propostas?
            </h2>
            <p className="max-w-md text-sm text-muted">
              Crie sua conta grátis e envie o primeiro orçamento hoje mesmo.
            </p>
            <Link href="/cadastro" className={buttonClasses({ size: "lg" })}>
              Criar conta grátis <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <LogoWordmark />
            <span className="text-[11px] text-subtle">Seus orçamentos, organizados.</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-muted">
            <Link href="/login" className="hover:text-foreground">Entrar</Link>
            <Link href="/cadastro" className="hover:text-foreground">Criar conta</Link>
            <span className="text-subtle">© OrçaBase</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
