<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# OrçaBase — project conventions for agents

SaaS de orçamentos e propostas comerciais para o mercado brasileiro.
Idioma da interface e dos documentos: **pt-BR**. Moeda: **BRL**. Fuso: **America/Sao_Paulo**.

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components, Partial Prefetching, React Compiler)
- React 19 · TypeScript strict · Tailwind CSS 4 (tokens em CSS variables)
- PostgreSQL (Supabase) · Prisma ORM
- Better Auth (e-mail/senha) · Zod · @react-pdf/renderer · date-fns · lucide-react
- Testes: Vitest (unit) · Playwright (e2e)

## Commands

- `npm run dev` · `npm run build` · `npm start`
- `npm run lint` · `npm run typecheck`
- `npm test` (unit) · `npm run test:e2e` (Playwright, requer dev server)
- `npm run smoke` (smoke de runtime contra `http://localhost:3000`)
- `npm run db:migrate` · `npm run db:deploy` · `npm run db:generate` · `npm run db:studio`

## Structure

- `src/app/(auth)` páginas de autenticação
- `src/app/(app)` área autenticada (dashboard, orçamentos, clientes, atividades, configurações)
- `src/app/p/[token]` página pública de proposta
- `src/app/api/auth/[...all]` handler do Better Auth
- `src/app/api/quotations/[id]/pdf` e `src/app/api/p/[token]/pdf` geração de PDF
- `src/components/{ui,domain,quotations,customers,settings,dashboard,brand,theme,app-shell,public,auth}`
- `src/lib` domínio, validação, auth, utils, temas, PDF
- `src/server` acesso a dados (DAL) e `src/server/actions` server actions
- `prisma/` schema e migrações · `tests/` unit e e2e · `docs/` documentação

## Non-negotiable rules

1. **Dinheiro é sempre inteiro em centavos** (`Int` no banco). Nunca `Float`. Totais são recalculados no servidor (`computeTotals`); números do cliente nunca são confiados.
2. **Toda consulta é multi-tenant**: filtre por `userId` nas leituras/mutações. Autorização é verificada no servidor (páginas, server actions e rotas), nunca só na UI.
3. **Server actions validam entrada com Zod** (`src/lib/validation.ts`) e revalidam a sessão (`requireUser`).
4. **Nunca exponha IDs como autorização**: links públicos usam token aleatório (32 bytes, base64url) em `/p/[token]`.
5. **Documentos históricos são imutáveis por snapshot**: dados de cliente/empresa são congelados no envio (`customerSnapshot`, `businessSnapshot`).
6. **Tema só via tokens semânticos** (`bg-surface`, `text-muted`, ...). Não espalhe cores hex pelos componentes; os 10 temas vivem em `src/app/globals.css`.
7. **PDF é independente do tema**: `src/lib/pdf/` usa cores fixas pensadas para impressão.
8. **Next.js 16**: `proxy.ts` (não middleware), `params`/`searchParams`/`cookies()` são assíncronos, `revalidateTag(tag, profile)` exige o segundo argumento. Rotas autenticadas podem bloquear (`export const instant = false`).
9. Novas páginas dinâmicas devem prever `loading.tsx` e tratamento de erro.
10. Ao terminar uma tarefa: `typecheck`, `lint`, testes e build antes de declarar conclusão.

## Useful skills installed

`better-auth-best-practices`, `supabase`/`supabase-postgres-best-practices`, `vercel-react-best-practices`,
`playwright-best-practices`, `test-driven-development`, `security-and-hardening`,
`ui-ux-pro-max`, `ui-styling`, `design-system`, `brand`.
