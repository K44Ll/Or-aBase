# Banco de dados

PostgreSQL (Supabase) gerenciado com Prisma ORM. Schema em `prisma/schema.prisma`,
migrações versionadas em `prisma/migrations/`.

## Convenções

- IDs: `cuid()` para entidades de domínio; o Better Auth gera os próprios IDs.
- Dinheiro: `Int` em centavos. Nunca `Float`/`Decimal` para valores monetários.
- Quantidade de item: `Decimal(12,3)` (até 3 casas decimais).
- Timestamps: `createdAt`/`updatedAt` em todas as entidades relevantes.
- Exclusão: clientes com histórico usam soft delete (`deletedAt`); o restante usa
  cascata conforme o vínculo.
- Toda entidade de tenant tem `userId` com índice.

## Entidades

### Autenticação (Better Auth)

| Modelo | Tabela | Papel |
| --- | --- | --- |
| `User` | `user` | Conta; nome, e-mail único, imagem |
| `Session` | `session` | Sessões (token único, expiração, IP, user agent) |
| `Account` | `account` | Credenciais/hash de senha e provedores |
| `Verification` | `verification` | Tokens de verificação (ex.: reset de senha) |

### Domínio

| Modelo | Tabela | Papel |
| --- | --- | --- |
| `BusinessProfile` | `business_profiles` | Perfil empresarial 1:1 com usuário (razão social, fantasia, contato, documento, validade/condições padrão) |
| `UserPreference` | `user_preferences` | Preferências 1:1 (tema atual) |
| `Customer` | `customers` | Clientes do tenant; `deletedAt` preserva histórico |
| `Quotation` | `quotations` | Orçamento: número sequencial global, status, datas, valores, snapshots JSON |
| `QuotationItem` | `quotation_items` | Itens ordenados por `position` |
| `QuotationEvent` | `quotation_events` | Timeline: tipo, autor opcional, metadata JSON |
| `PublicQuotationToken` | `public_quotation_tokens` | Tokens de acesso público (único, expiração, revogação) |
| `Plan` | `plans` | Planos conceituais (free/pro/business) |
| `Subscription` | `subscriptions` | Assinatura 1:1 por usuário (sem gateway implementado) |
| `UsageRecord` | `usage_records` | Métricas de uso por período (estrutura para limites) |

## Relacionamentos principais

```
User 1─1 BusinessProfile
User 1─1 UserPreference
User 1─1 Subscription ── Plan
User 1─N Customer
User 1─N Quotation
Customer 1─N Quotation        (onDelete: SetNull)
Quotation 1─N QuotationItem   (onDelete: Cascade)
Quotation 1─N QuotationEvent  (onDelete: Cascade)
Quotation 1─N PublicQuotationToken (onDelete: Cascade)
User 1─N UsageRecord         (onDelete: Cascade)
```

## Índices relevantes

- `Quotation`: `(userId, status)`, `(userId, createdAt)`, `(customerId)`, `number` único.
- `Customer`: `(userId, name)`, `(userId, deletedAt)`.
- `QuotationEvent`: `(quotationId, createdAt)`.
- `PublicQuotationToken`: `token` único, `(quotationId)`.
- `UsageRecord`: `(userId, metric, period)`.

## Snapshots

`Quotation.customerSnapshot` e `Quotation.businessSnapshot` (JSON) são gravados
no primeiro compartilhamento (quando o orçamento sai de `DRAFT`). PDFs e a página
pública priorizam o snapshot e caem para os dados atuais apenas se ele não
existir. Editar um cliente ou perfil depois não reescreve documentos emitidos.

## Migrações

```bash
npm run db:migrate -- --name <nome>   # desenvolvimento (gera + aplica)
npm run db:deploy                    # produção (aplica pendentes)
npm run db:generate                  # regenera o client
```

O ambiente usa o pooler do Supabase: `DATABASE_URL` (transação, porta 6543,
`?pgbouncer=true`) para o runtime e `DIRECT_URL` (sessão, porta 5432) para
migrações/introspecção.

## Seeds

Os planos conceituais são sincronizados de forma preguiçosa por `ensurePlans()`
(`src/server/plans.ts`) na primeira leitura da página de planos - sem script de
seed obrigatório.
