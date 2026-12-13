# Chat de IA

Assistente de IA disponível em todas as páginas autenticadas do OrçaBase, para tirar dúvidas de uso do app.

## O que faz

- Widget flutuante no canto inferior direito (`src/components/ai/ai-chat-widget.tsx`), montado no `AppShell`.
- Respostas em streaming (SSE), com fallback automático para resposta única quando o provedor não streama.
- "Memória" = histórico da própria conversa, persistido por usuário no Postgres e reenviado como contexto. Uma conversa ativa por usuário; "Nova conversa" apaga a atual (com confirmação).
- Não acessa dados comerciais do usuário (orçamentos, clientes, empresa) e não executa ações no app.

## Provedor

Roteia, compatível com OpenAI: `POST {ROTEIA_BASE_URL}/chat/completions`.

| Variável | Uso |
|---|---|
| `ROTEIA_API_KEY` | Chave da API (somente no servidor) |
| `MODEL` | Id do modelo no catálogo da Roteia |
| `ROTEIA_BASE_URL` | Opcional. Default `https://api.roteia.ai/v1`; usado para apontar a um stub em testes |

A chave nunca sai do servidor: só `src/lib/ai/roteia.ts` (com `server-only`) lê essas variáveis.

## Limites

- Mensagem: 1 a 4000 caracteres.
- `max_tokens` da resposta: 800.
- 50 mensagens por dia por usuário, contadas em `UsageRecord` (`ai_chat_request`), com o dia virando à meia-noite de America/Sao_Paulo. Ao passar, a API responde 429.

## Endpoints

- `POST /api/ai/chat` → body `{ message, retryUserMessageId? }`. Responde SSE (`delta`, `done`, `error`) e o header `X-User-Message-Id` (usado no "Tentar de novo").
- `GET /api/ai/conversation` → `{ conversation, messages }` (conversa vazia quando ainda não existe).
- `DELETE /api/ai/conversation` → limpa a conversa atual (idempotente).

Erros: 401 sem sessão, 400 entrada inválida, 429 limite diário, 502 falha do provedor.

## Dados

- `AiConversation` e `AiMessage` (`prisma/schema.prisma`), com cascata a partir do `User`.
- Todo acesso filtra por `userId` no DAL (`src/server/ai.ts`).

## Testes

- Unitários: validação, parser SSE, stream do assistente, contexto, fuso/limite, cliente Roteia, DAL e rotas (`tests/unit/ai-*.test.ts`).
- E2E: `tests/e2e/ai-chat.spec.ts` (UI com as rotas mockadas).

```bash
npm test
npm run test:e2e
```
