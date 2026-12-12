# Roadmap

Status em dezembro/2026. Marque itens à medida que forem concluídos.

## Concluído

### Fase 0 - Descoberta e planejamento
- [x] Inspeção do repositório, instruções (AGENTS.md) e documentação local do Next.js 16
- [x] Levantamento de skills, ferramentas e banco disponível
- [x] Definição de stack, arquitetura e decisões (docs/DECISIONS.md)

### Fase 1 - Fundação
- [x] Prisma schema completo + migração inicial aplicada
- [x] Better Auth (cadastro, login, logout, recuperação/redefinição de senha)
- [x] Design system com tokens semânticos e 10 temas completos
- [x] Identidade visual (logotipo, wordmark, favicon)
- [x] Shell autenticado (sidebar desktop, drawer mobile, user menu)
- [x] Landing page pública

### Fase 2 - Funcionalidades centrais
- [x] Dashboard com dados reais, gráfico de 6 meses, distribuição por status e período
- [x] CRUD de clientes com busca, histórico e criação de orçamento a partir do cliente
- [x] CRUD de orçamentos com itens dinâmicos, reordenação, descontos e cálculos no servidor
- [x] Status com regras de transição, duplicação e arquivamento
- [x] Perfil empresarial e padrões de orçamento
- [x] Configurações: perfil, empresa, aparência, plano

### Fase 3 - Documentos e compartilhamento
- [x] PDF profissional (A4, paginação, pt-BR, BRL) independente do tema
- [x] Link público com token seguro
- [x] Aprovação e recusa pelo cliente sem conta
- [x] Histórico de atividades por orçamento e global
- [x] Snapshots de cliente/empresa no envio

### Fase 4 - Polimento e confiabilidade
- [x] Responsividade (desktop, tablet, mobile)
- [x] Estados de carregamento (skeletons), vazio, erro e sucesso
- [x] Acessibilidade básica (labels, foco, teclado, `prefers-reduced-motion`)
- [x] Testes unitários (Vitest) e e2e do fluxo completo (Playwright)
- [x] Smoke test de runtime e QA visual por screenshots
- [x] Lint, typecheck e build limpos

### Fase 5 - Preparação para lançamento
- [x] Scripts de banco, documentação completa e README
- [x] Estrutura de planos e assinaturas (sem cobrança)
- [x] Variáveis de ambiente documentadas

## Pendente / próximos passos

### Dependências externas (exigem decisão ou credenciais)
- [ ] **Provedor de e-mail transacional** - sem `RESEND_API_KEY`, e-mails de
      recuperação de senha vão para o log do servidor. A integração via Resend já
      está implementada em `src/lib/mail.ts`.
- [ ] **Gateway de pagamentos** - nenhum plano pago pode ser ativado. Estrutura
      (`Plan`, `Subscription`, `UsageRecord`) pronta.
- [ ] **Domínio e deploy de produção** - configurar `BETTER_AUTH_URL` real e
      `DATABASE_URL` de produção.

### Produto
- [ ] Upload de logotipo (hoje `BusinessProfile.logoUrl` é um campo de texto)
- [ ] Alteração de e-mail com verificação (Better Auth `changeEmail`)
- [ ] Verificação de e-mail no cadastro
- [ ] Equipes/organizações (arquitetura já prevê `userId` por entidade)
- [ ] Aplicação real dos limites de plano (hoje existem apenas estruturalmente)
- [ ] 2FA e passkeys (plugins do Better Auth)
- [ ] Notificações (e-mail/WhatsApp) ao cliente e ao dono
- [ ] Assinatura desenhada no aceite do cliente

### Engenharia
- [ ] CSP com nonce e cabeçalhos de segurança em `next.config.ts`
- [ ] Rate limit distribuído (secondary storage)
- [ ] E2E em CI + deploy automatizado
- [ ] Observabilidade (OpenTelemetry/Vercel Analytics)
- [ ] Auditoria de dependências (`npm audit`) e atualização de vulnerabilidades
- [ ] Testes de componentes para formulários críticos
- [ ] Internacionalização (hoje pt-BR fixo)

## Limitações conhecidas

- A cobrança está **desativada**; a página de planos informa isso abertamente.
- Sem provedor de e-mail configurado, o link de recuperação aparece no console
  do servidor (útil em desenvolvimento, não em produção).
- O rate limit da resposta pública é em memória por instância.
- A logo no PDF usa o campo textual `logoUrl`; não há upload.
