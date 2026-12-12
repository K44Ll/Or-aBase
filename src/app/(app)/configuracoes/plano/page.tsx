import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { formatBRL } from "@/lib/utils";
import { ensurePlans, getUserPlan, listPlans } from "@/server/plans";
import { Check, Info } from "lucide-react";

export const metadata = { title: "Plano" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function PlanSettingsPage() {
  const user = await requireUser();
  await ensurePlans();
  const [current, plans] = await Promise.all([getUserPlan(user.id), listPlans()]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-2 rounded-md border border-info/25 bg-info/10 px-3 py-2 text-xs leading-relaxed text-info">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <p>
          Cobrança desativada: nenhum pagamento é processado nesta versão. A estrutura de planos
          está pronta para receber um gateway no futuro.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.id === current?.id;
          const features = (plan.features ?? {}) as Record<string, unknown>;
          const limits = (plan.limits ?? {}) as Record<string, unknown>;
          return (
            <Card
              key={plan.id}
              className={isCurrent ? "border-primary/40 bg-primary/[0.04]" : undefined}
            >
              <CardHeader className="flex-row items-start justify-between">
                <div className="flex flex-col gap-0.5">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  <CardDescription>
                    {plan.priceCents === 0 ? "Grátis" : `${formatBRL(plan.priceCents)}/mês`}
                  </CardDescription>
                </div>
                {isCurrent ? <Badge tone="primary">Atual</Badge> : null}
              </CardHeader>
              <CardContent className="flex flex-col gap-2 pt-3 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-primary" />
                  {String(limits.quotationsPerMonth ?? "—")} orçamentos/mês
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-primary" />
                  {String(limits.customers ?? "—")} clientes
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-primary" />
                  PDFs e links públicos
                </span>
                {features.customBranding ? (
                  <span className="flex items-center gap-1.5">
                    <Check className="size-3.5 text-primary" />
                    Personalização de marca
                  </span>
                ) : null}
                {features.teamSeats ? (
                  <span className="flex items-center gap-1.5">
                    <Check className="size-3.5 text-primary" />
                    {String(features.teamSeats)} assentos de equipe
                  </span>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-[11px] leading-relaxed text-subtle">
        Os valores dos planos são hipóteses iniciais e podem mudar. Nenhuma assinatura paga pode
        ser ativada enquanto não houver um provedor de pagamentos configurado.
      </p>
    </div>
  );
}
