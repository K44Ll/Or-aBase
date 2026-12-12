# Decisões arquiteturais (ADR)

Formato curto: contexto → decisão → alternativas → consequências.

---

## ADR-001 · Next.js 16 App Router com Cache Components

**Contexto:** o repositório já usava Next.js 16.5.1 com `cacheComponents`,
`partialPrefetching` e React Compiler habilitados.

**Decisão:** manter a configuração e adotar o modelo de Cache Components:
rotas autenticadas e a página pública bloqueiam no servidor
(`instant = false`), com `loading.tsx`/Suspense para estados.

**Alternativas:** desligar Cache Components (retroceder o framework);
empurrar todo o acesso de sessão para dentro de Suspense boundary
(mais complexo para um app inteiramente autenticado).

**Consequências:** navegação autenticada é dinâmica por natureza; o build valida
prerender e exige tratamento explícito de APIs de request.

---

## ADR-002 · Prisma com PostgreSQL (Supabase pooler)

**Contexto:** banco PostgreSQL vazio disponível via pooler Supabase; Prisma já
presente no projeto.

**Decisão:** Prisma ORM; `DATABASE_URL` (transação, 6543) para runtime e
`DIRECT_URL` (sessão, 5432) para migrações.

**Alternativas:** Drizzle (menos maduro no projeto existente), SQL puro
(mais trabalho manual).

**Consequências:** schema tipado e migrações versionadas; pooler exige
`?pgbouncer=true` no runtime.

---

## ADR-003 · Better Auth para autenticação

**Contexto:** necessidade de auth real, segura e extensível.

**Decisão:** Better Auth com adapter Prisma, e-mail/senha, sessões em banco.

**Alternativas:** NextAuth/Auth.js (menos flexível para credenciais
customizadas), implementação própria (risco alto).

**Consequências:** tabelas `user/session/account/verification`; plugins futuros
(2FA, passkeys, organizações) disponíveis; skill de boas práticas instalada.

---

## ADR-004 · Dinheiro como inteiro em centavos

**Contexto:** valores monetários precisam de exatidão em somas e PDFs.

**Decisão:** `Int` em centavos no banco e no código; parsing/formatting em
`src/lib/utils.ts`; total por item = `Math.round(quantidade × valorUnitário)`
(arredondamento half-up para o centavo); subtotal = soma dos itens; total =
`max(0, subtotal − desconto + acréscimo)`; validação de desconto no servidor.

**Alternativas:** `Decimal` do Prisma (serialização mais pesada na UI),
`Float` (inaceitável).

**Consequências:** nenhuma imprecisão binária; regra de arredondamento testada.

---

## ADR-005 · Server actions com Zod para mutações

**Contexto:** formulários ricos (itens dinâmicos) e necessidade de autorização.

**Decisão:** server actions em `src/server/actions/*`, input tipado validado por
Zod, retorno discriminado `{ ok } | { ok:false, error }`; revalidação por
`revalidatePath`.

**Alternativas:** REST route handlers (mais boilerplate), tRPC (dependência
extra).

**Consequências:** menos código de transporte; cada action é um endpoint público
e por isso revalida sessão e propriedade.

---

## ADR-006 · Tokens de capacidade para links públicos

**Contexto:** o cliente final não deve criar conta; não se pode permitir
enumeração de orçamentos.

**Decisão:** `PublicQuotationToken` com 32 bytes aleatórios (base64url) único;
a rota pública resolve apenas pelo token; revogação e expiração suportadas;
respostas genéricas para tokens inválidos.

**Alternativas:** links assinados (HMAC) - viáveis, mas revogação exigiria
estado de qualquer forma; IDs assinados (`/p/quoteId?signature`) expõem ID.

**Consequências:** link funciona como capability; vazado, dá acesso - por isso a
revogação existe e o dono controla.

---

## ADR-007 · Snapshots de documentos

**Contexto:** editar cliente/empresa não pode reescrever orçamentos já enviados.

**Decisão:** `customerSnapshot` e `businessSnapshot` (JSON) gravados quando o
orçamento sai de `DRAFT`; PDF e página pública priorizam o snapshot.

**Alternativas:** tabela de versões normalizada (mais complexa para o benefício).

**Consequências:** leitura simples e imutável; duplicação controlada de dados.

---

## ADR-008 · PDF com @react-pdf/renderer e fontes padrão

**Contexto:** PDFs profissionais, multi-página, com pt-BR e sem depender do tema.

**Decisão:** `@react-pdf/renderer` no servidor, layout A4 próprio, cores fixas de
impressão, fontes Helvetica embutidas (WinAnsi cobre acentos do pt-BR).

**Alternativas:** Playwright/Puppeteer para "imprimir" HTML (chromium no runtime),
pdf-lib (layout manual demais).

**Consequências:** geração pura em Node, sem binário de navegador; tipografia
limitada às fontes padrão (documentado como evolução possível).

---

## ADR-009 · Temas por variáveis CSS + script anti-flash

**Contexto:** 10 temas completos sem duplicar componentes e sem hydration
mismatch.

**Decisão:** tokens semânticos em `globals.css` sob `[data-theme="..."]`; script
inline mínimo aplica o tema antes do paint; persistência em localStorage
(imediato) + cookie + `UserPreference` (entre dispositivos).

**Alternativas:** Tailwind `darkMode` (só 2 temas), CSS-in-JS por tema (peso).

**Consequências:** um único conjunto de componentes; previews reutilizam o mesmo
CSS via `data-theme` aninhado.

---

## ADR-010 · Soft delete para clientes com histórico

**Contexto:** excluir cliente com orçamentos destruiria histórico comercial.

**Decisão:** se há orçamentos, `deletedAt` (soft delete); sem orçamentos,
hard delete.

**Alternativas:** sempre bloquear exclusão (UX pior), sempre soft delete
(lixo desnecessário).

---

## ADR-011 · Ciclo de vida do orçamento

**Contexto:** status precisam de regras claras e auditáveis.

**Decisão:** `DRAFT → SENT → VIEWED → APPROVED|REJECTED`, com `EXPIRED` por
validade. Edição/exclusão apenas em `DRAFT`; arquivamento é independente do
status (`archivedAt`); eventos registrados em toda transição.

**Alternativas:** status livre (histórico inconsistente).

**Consequências:** transições condicionais no banco (`updateMany`) resistem a
corridas; documentos emitidos permanecem íntegros.

---

## ADR-012 · Vitest + Playwright

**Contexto:** lógica pura testável separada de fluxos reais de UI.

**Decisão:** Vitest para dinheiro/domínio/validação; Playwright para o fluxo
completo em navegador real (com banco real).

**Alternativas:** Jest (mais config no ESM), apenas e2e (lento e frágil).

**Consequências:** confiança nos cálculos + provas de integração end-to-end.

---

## ADR-013 · Planos estruturados, cobrança desativada

**Contexto:** monetização futura sem gateway configurado.

**Decisão:** modelar `Plan/Subscription/UsageRecord` e exibir os planos como
informação; nenhum botão promete compra; página informa "cobrança desativada".

**Alternativas:** Stripe mock (proibido pelo escopo), omitir planos.

**Consequências:** pronto para integrar um gateway sem dívida de UI enganosa.

---

## ADR-014 · Adapter de e-mail com fallback de desenvolvimento

**Contexto:** recuperação de senha exige envio de e-mail; não há provedor
configurado.

**Decisão:** `sendMail` usa Resend quando `RESEND_API_KEY` existe; caso
contrário registra a mensagem no log do servidor. O fluxo completo permanece
testável localmente.

**Alternativas:** bloquear a funcionalidade (pior), SMTP direto (mais config).

**Consequências:** em produção é obrigatório configurar um provedor (roadmap).
