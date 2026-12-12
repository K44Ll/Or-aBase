export const PLAN_DEFINITIONS = [
  {
    id: "free",
    name: "Free",
    priceCents: 0,
    tagline: "Para começar e organizar o essencial.",
    limits: { quotationsPerMonth: 10, customers: 50 },
    features: {
      pdf: true,
      publicLinks: true,
      themes: true,
      customBranding: false,
    },
    highlights: ["10 orçamentos por mês", "50 clientes", "PDF e links públicos", "Os 10 temas"],
  },
  {
    id: "pro",
    name: "Pro",
    priceCents: 2900,
    tagline: "Para quem vive de propostas.",
    limits: { quotationsPerMonth: 200, customers: 1000 },
    features: {
      pdf: true,
      publicLinks: true,
      themes: true,
      customBranding: true,
    },
    highlights: ["200 orçamentos por mês", "1.000 clientes", "Personalização de marca"],
  },
  {
    id: "business",
    name: "Business",
    priceCents: 5900,
    tagline: "Para agências e equipes comerciais.",
    limits: { quotationsPerMonth: 1000, customers: 10000 },
    features: {
      pdf: true,
      publicLinks: true,
      themes: true,
      customBranding: true,
      teamSeats: 5,
    },
    highlights: ["1.000 orçamentos por mês", "10.000 clientes", "5 assentos de equipe"],
  },
] as const;

export type PlanDefinition = (typeof PLAN_DEFINITIONS)[number];
