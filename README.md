# OrçaBase

**Seus orçamentos, organizados.**

SaaS de gestão de orçamentos e propostas comerciais para o mercado brasileiro:
crie propostas profissionais, gerencie clientes, compartilhe por link público e
acompanhe a aprovação do cliente em tempo real.

## Stack

| Camada | Escolha |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| UI | React 19, Tailwind CSS 4, design system próprio com 10 temas |
| Banco | PostgreSQL (Supabase) + Prisma ORM |
| Auth | Better Auth (e-mail/senha, sessões em banco) |
| Validação | Zod |
| PDF | @react-pdf/renderer |
| Testes | Vitest (unitário) + Playwright (e2e) |

## Funcionalidades

- Autenticação completa: cadastro, login, logout, recuperação e redefinição de senha.
- Dashboard com indicadores reais, filtro por período, gráfico de 6 meses e atividade recente.
- Clientes: CRUD, busca, histórico de orçamentos e criação de orçamento a partir do cliente.
- Orçamentos: itens com quantidade/valor, desconto, acréscimo, cálculos no servidor,
  status (rascunho, enviado, visualizado, aprovado, rejeitado, expirado), duplicação,
  arquivamento e histórico de eventos.
- PDF profissional independente do tema, com identidade da empresa e paginação.
- Link público seguro: o cliente visualiza, baixa o PDF e aprova ou recusa sem conta.
- Perfil empresarial com padrões de orçamento.
- 10 temas completos, com troca imediata e persistência por usuário.
- Isolamento multi-tenant em todas as consultas.

## Começando

### Pré-requisitos

- Node.js 20.9+ (desenvolvido no Node 24)
- Um banco PostgreSQL acessível (o projeto usa um pooler Supabase)

### Variáveis de ambiente

Crie `.env` (ou `.env.local`):

```bash
DATABASE_URL="postgresql://..."   # conexão pooled (runtime)
DIRECT_URL="postgresql://..."     # conexão direta (migrações)
BETTER_AUTH_SECRET="..."          # mínimo 32 caracteres
BETTER_AUTH_URL="http://localhost:3000"
# opcionais:
RESEND_API_KEY=""                # sem isso, e-mails vão para o log do servidor
MAIL_FROM="OrçaBase <no-reply@example.com>"
```

Gere o secret com: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`

### Instalação

```bash
npm install
npm run db:generate      # gera o Prisma Client
npm run db:deploy        # aplica as migrações existentes
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sem emitir |
| `npm test` | Testes unitários (Vitest) |
| `npm run test:e2e` | Testes end-to-end (Playwright) |
| `npm run smoke` | Smoke test de runtime contra o servidor local |
| `npm run db:migrate` | Nova migração em desenvolvimento |
| `npm run db:deploy` | Aplica migrações pendentes |
| `npm run db:studio` | Prisma Studio |

## Estrutura

```
src/
  app/
    (auth)/            login, cadastro, recuperação de senha
    (app)/             dashboard, orçamentos, clientes, atividades, configurações
    p/[token]/         página pública da proposta
    api/auth/          handler do Better Auth
    api/quotations/    PDF autenticado
    api/p/             PDF público
  components/          ui, domínio, shell, formulários
  lib/                 domínio puro, validação, auth, utils, temas, PDF
  server/              acesso a dados (DAL) e server actions
prisma/                schema + migrações
tests/                 unit/ e e2e/
docs/                  arquitetura, banco, segurança, roadmap e decisões
```

## Testes

```bash
npm test                       # unitários (dinheiro, domínio, validação)
npm run test:e2e               # fluxo completo no navegador (requer dev server)
node scripts/smoke.mjs         # health check de auth e rotas
node scripts/visual-check.mjs  # screenshots de QA visual
```

## Documentação

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — arquitetura e módulos
- [docs/DATABASE.md](docs/DATABASE.md) — modelagem e migrações
- [docs/SECURITY.md](docs/SECURITY.md) — modelo de segurança
- [docs/ROADMAP.md](docs/ROADMAP.md) — fases e pendências
- [docs/DECISIONS.md](docs/DECISIONS.md) — decisões técnicas

## Deploy

Compatível com Vercel. Configure as variáveis de ambiente, use a conexão
pooled como `DATABASE_URL` e a direta como `DIRECT_URL`, e rode
`npm run db:deploy` no pipeline de deploy.

## Licença

Proprietário. Todos os direitos reservados.
