# Arquitetura

## Visão geral

O OrçaBase é um SaaS multi-tenant de orçamentos comerciais construído sobre
Next.js 16 (App Router). Toda a renderização inicial acontece no servidor; o
cliente recebe HTML/RSC já com os dados autorizados.

```
app (rotas)  →  server actions / DAL  →  domínio puro (lib/domain)  →  Prisma  →  PostgreSQL
                        ↓                        ↓
                 requireUser/Zod          cálculos de dinheiro
```

Princípios:

- O servidor é a única autoridade: autenticação, autorização e cálculos.
- Dinheiro nunca usa ponto flutuante; tudo é inteiro em centavos.
- Dados históricos são imutáveis por snapshot.
- A UI é dirigida por tokens semânticos, nunca por cores fixas (exceto PDF/página pública).

## Modelo de renderização (Next.js 16)

O projeto usa **Cache Components** (`cacheComponents: true`) com **Partial
Prefetching**. Consequências:

- Rotas autenticadas (`src/app/(app)/layout.tsx`) leem `cookies()` via sessão e
  declaram `export const instant = false`: a navegação pode bloquear no servidor
  enquanto a sessão é resolvida. Isso é intencional para uma área logada.
- A página pública `/p/[token]` também bloqueia (`instant = false`), pois depende
  do token da URL.
- Páginas dinâmicas têm `loading.tsx` (skeletons reais) e o grupo autenticado tem
  `error.tsx`.
- Nada de `Date.now()`/`Math.random()` durante render; datas são calculadas com
  objetos `Date` únicos.

## Mapa de rotas

| Rota | Grupo | Descrição |
| --- | --- | --- |
| `/` | raiz | Landing page pública |
| `/login`, `/cadastro`, `/recuperar-senha`, `/redefinir-senha` | `(auth)` | Autenticação |
| `/dashboard` | `(app)` | Visão geral |
| `/orcamentos`, `/orcamentos/novo`, `/orcamentos/[id]`, `/orcamentos/[id]/editar` | `(app)` | Orçamentos |
| `/clientes`, `/clientes/novo`, `/clientes/[id]`, `/clientes/[id]/editar` | `(app)` | Clientes |
| `/atividades` | `(app)` | Histórico global |
| `/configuracoes/{perfil,empresa,aparencia,plano}` | `(app)` | Configurações |
| `/p/[token]` | pública | Proposta para o cliente |
| `/api/auth/[...all]` | API | Better Auth |
| `/api/quotations/[id]/pdf` | API | PDF autenticado |
| `/api/p/[token]/pdf` | API | PDF público |

## Autenticação e sessão

- **Better Auth** com adapter Prisma (modelos `User`, `Session`, `Account`,
  `Verification`), e-mail/senha e recuperação de senha.
- `src/proxy.ts` (novo nome de middleware no Next 16) faz apenas redirecionamentos
  otimistas com `getSessionCookie`.
- A verificação real acontece no servidor: `src/lib/session.ts` expõe
  `getSession()` (deduplicado por request com `React.cache`) e `requireUser()`
  (redireciona para `/login`).
- Server actions e route handlers repetem a checagem; nenhuma decisão de acesso
  depende de UI.

## Multi-tenancy

Toda entidade de domínio carrega `userId`. O DAL (`src/server/*.ts`) sempre
filtra por `userId`; recursos de outra conta retornam `null` → 404. Testes e2e
cobrem o isolamento entre duas contas.

## Domínio de orçamentos

- Dinheiro: `Int` em centavos; `computeTotals` (domínio puro) calcula subtotal e
  total com arredondamento half-up por item.
- Status: `DRAFT → SENT → VIEWED → APPROVED | REJECTED`, com `EXPIRED` quando a
  validade passa. `OPEN_STATUSES` e helpers ficam em `src/lib/domain/quotation.ts`.
- Apenas rascunhos podem ser editados/excluídos; demais devem ser arquivados.
- Eventos (`QuotationEvent`) registram criação, edição, envio, visualização,
  aprovação, recusa, arquivamento e expiração.
- Expirados são atualizados de forma idempotente no primeiro acesso após a data.

## Compartilhamento público

- Token aleatório de 32 bytes (base64url) em `PublicQuotationToken`; `/p/[token]`
  nunca usa IDs.
- O primeiro compartilhamento marca o orçamento como `SENT`, congela snapshots
  de cliente/empresa e define validade padrão.
- Visualização é registrada com `after()` (pós-resposta). Aprovação/recusa usam
  transação com `updateMany` condicional pelo status, impedindo respostas
  repetidas.
- Token revogado/expirado retorna a mesma mensagem genérica (sem enumeração).

## PDF

`@react-pdf/renderer` no servidor gera o documento em `src/lib/pdf/` com
identidade própria (independente do tema): cabeçalho da empresa, dados do
cliente, tabela de itens, totais, condições e paginação. Fontes padrão
(Helvetica) garantem acentuação pt-BR sem dependência de arquivos externos.

## Tema

- 10 temas completos em `src/app/globals.css`, expostos como variáveis
  semânticas (`--bg`, `--surface`, `--primary`, `--fg`, ...) mapeadas no
  `@theme inline` do Tailwind.
- `data-theme` no `<html>` + script inline antes do paint (localStorage/cookie)
  evita flash; preferência persistida em cookie e `UserPreference`.
- Pré-visualizações usam `data-theme` aninhado (mesmo CSS, sem duplicação).

## UI

- `src/components/ui`: primitivos (button, input, card, badge, dialog nativo,
  menu, tabela, toast, paginação, skeletons).
- `src/components/domain`: badge de status, feed de atividades.
- Formulários: componentes client com `useTransition`, feedback via toast e
  banner de erro; validação final sempre no servidor com Zod.

## Testes

- **Unitários (Vitest)** sobre módulos puros: dinheiro, domínio de orçamento,
  schemas de validação.
- **E2E (Playwright)**: fluxo completo (conta → cliente → orçamento → link
  público → aprovação → PDF → tema → isolamento entre contas).
- **Smoke** (`scripts/smoke.mjs`) e **QA visual** (`scripts/visual-check.mjs`).

## Performance

- Queries com índices por `userId`+status/data; listas paginadas.
- Streaming com Suspense/loading; nenhuma biblioteca de gráficos (SVG/CSS puro).
- Imagens otimizadas pelo `next/image` quando aplicável; bundle controlado
  (lucide-react, date-fns, zod, better-auth, react-pdf no servidor).
