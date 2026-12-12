# Segurança

Modelo de segurança do OrçaBase: autenticação, autorização, isolamento de dados
e proteção de links públicos. O princípio central é **nunca confiar no cliente**.

## Autenticação

- **Better Auth** com e-mail/senha; hashing de senha feito pela própria
  biblioteca (nunca armazenamos senha em texto puro).
- Sessões persistidas no banco (`Session`), cookie de sessão gerenciado pelo
  Better Auth (HttpOnly, SameSite, expiração de 7 dias com renovação diária).
- Recuperação de senha por token de verificação de uso único com expiração
  (1 hora) - o mesmo token não pode ser reutilizado.
- `BETTER_AUTH_SECRET` vive apenas em variáveis de ambiente.

## Autorização e multi-tenancy

- `requireUser()` valida a sessão em toda página autenticada.
- **Server actions** revalidam sessão e propriedade antes de qualquer mutação.
- O DAL filtra sempre por `userId`; um ID de outra conta resulta em 404 (não
  revela existência).
- O `proxy.ts` faz apenas redirecionamento otimista; jamais autoriza dados.

## Links públicos (capacidade por token)

- Tokens de 32 bytes criptograficamente aleatórios (`crypto.randomBytes`),
  codificados em base64url, únicos no banco.
- Nenhum ID sequencial é usado como autorização; a página `/p/[token]` busca
  somente pelo token.
- Respostas iguais para token inválido, revogado ou expirado (sem enumeração).
- Aprovação/recusa: transação com atualização condicional pelo status
  (`updateMany where status in OPEN`) impede respostas duplicadas/race.
- Revogação disponível ao dono; expiração acompanha a validade do orçamento.
- `Cache-Control: private, no-store` nos PDFs; página pública não é cacheada.

## Entrada e saída

- Toda entrada de mutação é validada com **Zod** no servidor
  (`src/lib/validation.ts`): tamanhos, formatos, datas, quantidades e limites.
- Prisma usa consultas parametrizadas (sem SQL concatenado).
- React escapa saída por padrão; não há HTML dinâmico injetado além do script
  constante de tema.
- Números financeiros são recalculados no servidor; valores do cliente são
  ignorados.

## CSRF e origem

- O Better Auth valida origem nas rotas de auth; server actions do Next têm
  checagem de origem embutida.
- `trustedOrigins` limitado a `BETTER_AUTH_URL`.

## Rate limiting

- Endpoints do Better Auth usam o rate limit embutido da biblioteca.
- A resposta pública (aprovar/recusar) tem limite em memória por token
  (10 tentativas/minuto) e valida o formato do token antes de tocar no banco.
  Em múltiplas instâncias, esse limite é por instância (suficiente como defesa
  adicional; o token de alta entropia é a barreira principal).

## Segredos e configuração

- Nenhuma credencial no código-fonte; apenas variáveis de ambiente
  (`DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`,
  opcionais `RESEND_API_KEY`, `MAIL_FROM`).
- `.env`/`.env.local` fora do controle de versão (`.gitignore`).
- Dados privados nunca são enviados ao cliente sem necessidade: a página pública
  recebe apenas o necessário para a proposta.

## Erros e logs

- Erros de servidor não expõem stack traces ao cliente; `error.tsx` mostra
  mensagem amigável e o digest.
- Eventos de negócio (visualização, aprovação, recusa) ficam em
  `QuotationEvent` com metadata mínima - sem dados pessoais desnecessários.

## Pendências de hardening

Documentadas no roadmap: CSP com nonce, verificação de e-mail, 2FA,
rate limit distribuído, auditoria de dependências (`npm audit`), upload seguro
de logotipo quando existir.
