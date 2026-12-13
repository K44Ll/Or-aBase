# Chat de IA no OrçaBase — Design

Data: 2026-12-13
Status: aguardando aprovação

## Contexto e intenção

Usuários do OrçaBase precisam de ajuda para usar o app (criar orçamento, cadastrar cliente, enviar proposta, configurar empresa, gerar PDF...). Queremos um assistente de IA dentro do app, acessível de qualquer página autenticada, que responda dúvidas de uso em pt-BR.

A "memória" do chat é o histórico da própria conversa: as mensagens são persistidas por usuário no Postgres e reenviadas como contexto, então a conversa continua em outro dia, aba ou dispositivo.

Provedor: Roteia (`https://api.roteia.ai/v1/chat/completions`, compatível com OpenAI). Chave e modelo vêm de `ROTEIA_API_KEY` e `MODEL` (já no `.env`).

## Objetivos

- Widget flutuante presente em todas as páginas autenticadas, montado no `AppShell`.
- Painel de chat com histórico, envio, streaming e botão de parar.
- Resposta em streaming via SSE; fallback automático para resposta única quando o upstream não streamar.
- Histórico persistido por usuário e reenviado como contexto (memória).
- Chave da API exclusivamente no servidor; o navegador só fala com `/api/ai/*`.
- Limite diário de uso por usuário para proteger a chave.
- UI pt-BR usando apenas tokens semânticos de tema.

## Não-objetivos

- Acessar os dados comerciais do usuário (orçamentos, clientes, empresa) no prompt.
- Tool calling, ou seja, o chat executar ações no app.
- RAG, upload de arquivos, voz.
- Múltiplas conversas simultâneas na UI (o schema permite evoluir depois).

## Anti-objetivos

- Chat que acesse ou modifique dados de outro tenant.
- Expor `ROTEIA_API_KEY`, `MODEL` ou o system prompt ao cliente.
- Renderizar HTML vindo do modelo.
- In-memory rate limit (não funciona com múltiplas instâncias).

## Restrições

- Multi-tenant: toda leitura/escrita filtra por `userId`; autorização no servidor.
- Dinheiro/limites sempre no servidor; nada confiado ao cliente.
- Next.js 16 App Router, React Compiler, Prisma/Postgres (Supabase), Vitest + Playwright.
- Nesta máquina a porta 3000 está reservada pelo Windows (faixa 2946–3045 do Hyper-V/WinNAT); testes manuais usam `-p 3200`.
- Validação de entrada com Zod em `src/lib/validation.ts`.

## Abordagens consideradas

**A. Widget flutuante + streaming + histórico persistido (escolhida).**
Balão no canto inferior direito em todas as páginas, resposta token a token, conversa salva no banco. Melhor experiência; mais trabalho.

**B. Widget flutuante sem streaming.**
Mesma UI, mas a resposta chega de uma vez. Bem mais simples, porém a sensação com respostas longas é ruim.

**C. Página dedicada `/assistente`.**
Chat em tela cheia. Layout mais simples, mas o usuário sai do contexto do app para pedir ajuda.

A escolhida foi A, com um detalhe pragmático: se a Roteia não devolver stream, o mesmo código cai para a resposta completa sem quebrar a UI (a experiência vira B naquele momento).

## Decisões de design (minhas, corrigíveis)

- **Uma conversa ativa por usuário.** O botão "Nova conversa" apaga a conversa atual (com confirmação) e começa limpa. O schema não impede várias conversas, mas a UI v1 só mostra uma.
- **Modelo de dados** (`prisma/schema.prisma`):
  - `AiConversation` (`id`, `userId` FK cascade, `title`, `createdAt`, `updatedAt`; índice `[userId, updatedAt]`).
  - `AiMessage` (`id`, `conversationId` FK cascade, `role` enum `USER|ASSISTANT`, `content`, `model?`, `promptTokens?`, `completionTokens?`, `createdAt`; índice `[conversationId, createdAt]`).
  - `User.aiConversations` na relação.
- **Contexto enviado ao modelo**: system prompt fixo (escopo: como usar o OrçaBase; nunca dados do usuário) + as últimas ~12 mensagens ou ~6k caracteres, sempre preservando a última mensagem do usuário e nunca começando o histórico por uma mensagem do assistente. O system prompt é montado no servidor e não pode ser sobrescrito pelo cliente.
- **Limites**: mensagem de até 4000 caracteres; `max_tokens` 800; 50 requisições/dia por usuário, retornando 429 com mensagem em pt-BR.
  - Conta 1 requisição por chamada realmente feita ao upstream, inclusive abortada ou parcial (os tokens foram consumidos).
  - Não conta 429 (rejeitada antes) nem 502 quando o upstream falha antes de começar a responder.
  - A checagem e a reserva do uso acontecem numa transação serializável (evita duas requisições concorrentes passarem no limite); a reserva é removida se o upstream falhar antes de streamar.
  - `UsageRecord` com `metric: "ai_chat_request"` e `period` = início do dia em America/Sao_Paulo (convertido para UTC). Tokens de prompt/completion também são registrados quando disponíveis.
- **Endpoints** (Route Handlers, runtime Node, escopo sempre a sessão):
  - `POST /api/ai/chat` → valida `{ message, retryUserMessageId? }`, persiste a mensagem do usuário, chama a Roteia e devolve SSE (`user`, `delta`, `done`, `error`).
  - `GET /api/ai/conversation` → `200 { conversation: null | {...}, messages: [] }` (nunca 404 por ainda não existir conversa).
  - `DELETE /api/ai/conversation` → idempotente, `200 { ok: true }`.
  - "Conversa atual" = a mais recente por `updatedAt`. A v1 não aceita id de conversa na URL: o isolamento entre tenants é garantido no DAL (`findFirst({ where: { id, userId } })`) e coberto por teste próprio, não por um 404 endereçável.
- **Módulos**:
  - `src/lib/ai/roteia.ts` (`server-only`): lê `ROTEIA_API_KEY`, `MODEL` e `ROTEIA_BASE_URL` (default `https://api.roteia.ai/v1`; override usado só em testes), monta a chamada e normaliza erros.
  - `src/lib/ai/context.ts`: system prompt e recorte do histórico.
  - `src/lib/ai/sse.ts`: parser SSE puro (testável).
  - `src/server/ai.ts` (`server-only`, DAL): conversa, mensagens, limite e uso.
  - Schemas: `chatSendSchema` em `src/lib/validation.ts`.
- **UI** (`src/components/ai/`): `ai-chat-widget.tsx` (launcher + painel + estado), `chat-message-list.tsx`, `chat-composer.tsx`. Montado em `src/components/app-shell/app-shell.tsx`.
- **Renderização**: texto puro com `whitespace-pre-wrap`; nada de `dangerouslySetInnerHTML`.
- **Persistência**: mensagem do usuário antes da chamada upstream; mensagem do assistente no `finally` (mesmo parcial, se o usuário abortar).
- **Retry**: o evento SSE `user` entrega o `userMessageId`; "Tentar de novo" reposta com `retryUserMessageId`. O servidor confere que a mensagem é do usuário, pertence à conversa e é a última mensagem do usuário, apaga qualquer resposta parcial do assistente depois dela, não duplica a mensagem do usuário e chama o modelo de novo.
- **Abort**: `AbortController` no cliente, `signal` repassado ao `fetch` upstream, para não continuar cobrando tokens.
- **Erros**: 401 sem sessão; 400 entrada inválida; 429 limite; 502 falha upstream. Não há 404 endereçável na v1 (ver Endpoints). Depois de iniciado o stream, erros vão como evento SSE `error`. O cliente mantém a mensagem do usuário e oferece tentar de novo.
- **Logs**: nunca logar chave, prompt completo ou conteúdo das mensagens; apenas modelo, status, latência e id de requisição quando houver.

## Fluxo de uma mensagem

1. Usuário digita e envia no widget.
2. `POST /api/ai/chat` → sessão (`getSession`) ou 401.
3. Zod valida `{ message }` (1–4000).
4. DAL obtém/cria a conversa do usuário, reserva o uso diário (transação serializável) e salva a mensagem do usuário.
5. Contexto = system prompt + histórico recortado.
6. `fetch` na Roteia com `stream: true`; se o upstream responder erro antes do stream, remove a reserva e devolve 502.
7. `ReadableStream` repassa `delta.content` como eventos SSE; ao final salva a mensagem do assistente e os tokens; em erro/abort salva o parcial (a reserva fica, pois houve consumo).
8. Cliente concatena os deltas na bolha do assistente; "parar" aborta; em erro, "Tentar de novo" usa `retryUserMessageId`; ao reabrir o widget, o histórico vem do banco.

## Arquivos afetados

- `prisma/schema.prisma` (+ migração)
- `src/lib/validation.ts`
- `src/lib/ai/{roteia,context,sse}.ts` (novos)
- `src/server/ai.ts` (novo)
- `src/app/api/ai/chat/route.ts`, `src/app/api/ai/conversation/route.ts` (novos)
- `src/components/ai/{ai-chat-widget,chat-message-list,chat-composer}.tsx` (novos)
- `src/components/app-shell/app-shell.tsx` (montar o widget)
- `tests/unit/{ai-context,ai-sse,validation}.test.ts`
- `tests/e2e/ai-chat.spec.ts`
- `docs/` (esta spec + nota de uso)

## Testes e verificação

- Unit (Vitest, node): schemas do chat; recorte do histórico (mantém system + últimas mensagens, respeita orçamento, não começa com assistant); parser SSE (chunks partidos, `[DONE]`, linhas malformadas, chunk de usage); decisão de limite.
- E2E (Playwright, com `ROTEIA_BASE_URL` apontando para um stub local iniciado junto do `webServer`): usuário novo abre o widget, envia, vê a resposta e, após reload, o histórico persistido (rota e banco reais, só o upstream é stub); 401 sem sessão. O stub evita custo e flakiness.
- Isolamento entre tenants: teste unitário do DAL verificando que toda consulta filtra por `userId` (a v1 não expõe id de conversa para endereçar outro tenant).
- Sem chamada real à Roteia no suite padrão (custo e flakiness); smoke manual documentado.
- Antes de declarar concluído: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## O que fica para o builder

- Texto exato do system prompt (em pt-BR, curto, escopo de uso do app).
- Visual exato do widget (dentro dos tokens do tema): tamanhos, estados vazio/carregando/erro.
- Textos exatos das mensagens de erro e dos exemplos de pergunta no estado vazio.
