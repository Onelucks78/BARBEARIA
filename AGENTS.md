# AGENTS.md — Como trabalhar em Detalhes Barbearia

As instruções do proprietário definem o trabalho autorizado. Este guia vale para
qualquer agente que edite este repositório.

O repositório é um sistema de barbearia em TypeScript: React no navegador,
Express no servidor, Supabase como banco/autenticação e Stripe para assinatura.

## Stack real

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + Vite 6 + Tailwind CSS 4, Motion e Lucide React |
| Backend | Express 4 em TypeScript, via `tsx` em dev e `esbuild` no build |
| Banco | Supabase (PostgreSQL); migrations em `supabase/migrations/` |
| Autenticação | Supabase Auth (JWT) |
| Pagamento | Stripe (checkout, portal, webhook assinado) |
| Validação | Zod no servidor (`server/shared/schemas.ts`) |
| Testes | Vitest (`src/lib/telefone.test.ts` e `server/repositories/*.test.ts`) |
| Linguagem | TypeScript |

## Comandos reais

Todos vêm de `package.json`. Não invente comando nem altere o significado deles.

| Comando | O que faz |
|---|---|
| `npm run dev` | `tsx server.ts` — Express com Vite em middleware, porta 3000 |
| `npm run build` | `vite build` + bundle `dist/server.cjs` |
| `npm run build:api` | Gera `api/_app.mjs`, bundle serverless da Vercel |
| `npm start` | `node dist/server.cjs` — serve `dist/` em produção |
| `npm run lint` | `tsc --noEmit` |
| `npm test` | `vitest run` |
| `npm run db:push` | Aplica migrations via `scripts/run-migrations.ts` |
| `npm run db:verify` | Confere o schema via `scripts/verify-schema.ts` |

## 1. Encontrar a responsabilidade antes de editar

1. Confirme a raiz e o estado: `git rev-parse --show-toplevel` e
   `git status --short`. Preserve alterações e arquivos não rastreados.
2. Localize a funcionalidade em [docs/modules/INDEX.md](docs/modules/INDEX.md).
   [docs/INDEX.md](docs/INDEX.md) reúne as entradas documentais.
3. Leia o README do domínio antes de alterar a área. Se tocar contrato
   compartilhado, leia também o README da fronteira.
4. Abra os arquivos vizinhos e confirme o padrão real: nomes, camadas, tratamento
   de erro, validação, autorização e testes. Confira consumidores antes de mudar
   qualquer interface.
5. Ao concluir, sincronize o README e o índice que a mudança afetou.

## 2. Padrão documental

- A documentação Markdown própria usa somente três formatos: AGENTS, INDEX e
  README. Não crie changelog, relatório de execução, plano histórico nem
  cópia de arquitetura. O relato fica no chat e o histórico no Git.
- Escreva no presente do indicativo. Descrição que mudou é substituída no lugar;
  não entra "antes era/agora é".
- AGENTS orienta, INDEX localiza, README explica responsabilidade e contrato. O
  código confirma a implementação.
- Funcionalidade nova ganha README na própria pasta e linha no índice. README
  cobre: responsabilidade, entradas/arquivos, fluxo, contratos, dependências
  compartilhadas, consumidores, verificação e limites.
- O índice aponta para o dono; não duplica regra de negócio.
- Não edite `docs/ARVORE.txt` à mão: é gerada por `npm run tree` (mesmo comando
  que `node scripts/gerar-arvore.mjs`). Regenerar após criar, remover ou mover
  caminho. `npm run tree:check` não grava e serve para conferir.

## 3. Arquitetura modular e fronteiras

| Fronteira | Conteúdo |
|---|---|
| `src/features/` | UI por domínio: `admin`, `visitor`, `booking`, `client`, `auth` |
| `server/modules/` | rotas HTTP por domínio, montadas em `server/app.ts` |
| `server/repositories/` | acesso a dados (Supabase service role ou `db.json`) |
| `server/services/` | regra compartilhada: slots e planos |
| `server/data/` | infraestrutura: `json-store`, tempo, cliente Supabase e seed |
| `server/shared/` | transversal: auth, schemas, validação, Supabase e Stripe |
| `src/lib/`, `src/components/ui/` | sessão/cliente Supabase, helpers e componentes base (alias `@/` resolve para `src/`) |

Dependência permitida no backend: `modules` pode importar `repositories`,
`services`, `data` e `shared`; `repositories` pode importar `data` e `services`;
`services` pode importar `data`; `data` não importa das camadas acima.

Não crie `utils` genérico. Código compartilhado tem dono e README — hoje os
donos são [server/README.md](server/README.md) e
[server/repositories/README.md](server/repositories/README.md).

## 4. Regra dos shims

Estes arquivos existem só como fachada de compatibilidade:

- `src/components/AdminLayout.tsx`
- `src/components/VisitorLayout.tsx`
- `src/components/UserLayout.tsx`
- `src/components/BookingWizard.tsx`
- `src/components/AuthModal.tsx`
- `src/components/ClientAuthModal.tsx`

A implementação mora em `src/features/**`. Editar o shim é erro: a mudança some
na próxima vez que o reexport for conferido e fica no lugar errado. Abra o
arquivo de destino e altere lá.

## 5. Implementação e modularização

- Siga o padrão dos arquivos vizinhos. Não introduza biblioteca, cliente HTTP,
  store, sistema de estilo ou convenção nova sem necessidade explícita e sem
  registrar a decisão no README dono.
- Uma responsabilidade por arquivo/módulo. Não misture rota, estado, fetch, regra
  e renderização no mesmo arquivo.
- O tamanho é sintoma, não critério. Arquivo com mais de uma responsabilidade ou
  que passa de ~300–400 linhas e continua crescendo pede extração para
  `hooks`, `components`, `services`, `lib` ou módulo próprio — preservando
  contratos, estado e callbacks. Não use "não há limite de linhas" como licença
  para um arquivo de milhares de linhas.
- Reutilize SDK, componentes, hooks e regras existentes. Cópia, wrapper ou
  reexport só com consumidor que justifique.
- Preserve visual, classes, fontes, animações e navegação sem pedido de mudança.
- Mudança de schema exige migration em `supabase/migrations/` que preserve dados.
- Código existente não prova funcionalidade ativa. Confira `src/App.tsx` e
  `server/app.ts`.

## 6. Autoridade do servidor

Autenticação, autorização, preço cobrado, criação e cancelamento de reserva,
disponibilidade de horário, elegibilidade/preço de plano VIP e resultado
financeiro são decididos no servidor. O cliente apresenta o estado e envia
comandos; nunca calcula o valor final nem concede acesso.

- `server/shared/auth.ts` preenche `req.userId`, `req.userEmail`, `req.isAdmin` e
  `req.barbeiroId` a partir do JWT; `requireAuth` e `requireAdmin` barram o resto.
- Identidade do cliente vem do JWT, não de query ou corpo. Admin só é aceito onde
  a rota é explicitamente `/admin/*`.
- `src/features/booking/lib/planPricing.ts` é prévia visual; o preço real é do
  servidor.

## 7. Invariantes que não podem regredir

- **Purge da agenda.** `purgeOldAgendamentos` corta em
  `getTodayLocalDateString()` (`server/data/time.ts`), que subtrai 3 horas do
  relógio UTC para obter a data local (UTC-3). Trocar por
  `new Date().toISOString()` apaga reservas do dia local depois da meia-noite UTC.
- **Assinatura e VIP.** `observacoes.subscription` é gravado somente em
  `server/modules/billing/`: pelo webhook da Stripe e pela reconciliação de
  `GET /api/stripe/subscription`. Qualquer outro caminho preserva o bloco
  existente (`server/repositories/clients.ts`). Perfil de cliente e rota de admin
  não concedem VIP. `isClientVip` exige `status === 'ativo'`.
- **Fallback `db.json`.** `db.json` é fallback offline quando o Supabase não está
  configurado, ou inacessível no boot local de `server.ts`. Não é fonte de verdade
  em produção e é ignorado no Git. Em serverless não há fallback.
- **Webhook idempotente.** O evento é marcado em `stripe_webhook_events` só
  depois do processamento bem-sucedido. Sem essa trava, a reentrega da Stripe
  duplica o lançamento financeiro e infla o faturamento.
- **Receita ao concluir.** Marcar um agendamento como `concluido` cria o
  lançamento financeiro com `agendamento_id` (categoria `Serviços`,
  `forma_pagamento: 'outro'`, data local); sair de `concluido` estorna pelo
  mesmo id. A operação é idempotente nos dois sentidos: reconcluir reativa a
  linha estornada em vez de inserir outra, e o índice único
  `uq_lanc_agendamento` garante isso no banco. A receita de serviço é
  registrada em `repositories/bookings.ts`, não por trigger.
- **Uma fonte de receita.** O Balanço soma **lançamentos**, nunca
  `agendamentos.preco_cobrado` junto com eles. `produtosVendidos` e
  `outrasEntradas` são recortes informativos, não parcelas somadas de novo.
  Somar as duas origens duplica o faturamento.
- **Tenant explícito.** Nenhuma query devolve dados de mais de uma barbearia.
  Admin usa `adminBarbeiroId(req)` (JWT); rota pública usa `slugDoTenant(req)`
  — `BARBEIRO_SLUG` do deploy, com `?slug=` só sob `ALLOW_SLUG_OVERRIDE=true`.
  Repositório sem tenant devolve vazio, não "todos".
- **Escrita só pelo servidor.** A anon key é pública e não escreve: as policies
  de INSERT/UPDATE anônimas foram removidas na migration `023`. Toda escrita
  passa pelo Express com service role, depois de `attachUser` +
  `requireAuth`/`requireAdmin` + Zod. Não recrie policy de escrita para `anon`
  ou `authenticated`.

## 8. Validação proporcional

| Mudança | Verificação mínima |
|---|---|
| Só documentação | conferir caminhos e links; não rodar build |
| Movimento/rename/import | `npx tsc --noEmit`, `npm run build`, rota ainda registrada |
| Comportamento | `npm test` no fluxo afetado e verificação manual do caminho alterado |
| Schema | migration aplicada em banco isolado, dados preservados, `npm run db:verify` |
| UI | `npm run build` e conferência no navegador; build não homologa visual |
| Dinheiro/auth | servidor em ambiente isolado; nunca produção |

A suíte automatizada cobre telefone, regras de `observacoes`, período do
finanças e tenancy (42 testes em 6 arquivos); `npm test` passando **não** cobre
API real, Stripe, agenda ou UI. Os `scripts/*.ts` de E2E são manuais e exigem
servidor rodando.

## 9. Portão de encerramento

Antes de dizer que terminou, rode e cole a saída real:

```powershell
npx tsc --noEmit
npm test
npm run build
npm run tree:check
```

Confira também `git status --short` e `git diff --check`. O build compila; ele não
prova que a tela funciona, que a Stripe responde ou que a migration aplicou. Se
algo ficou fora de verificação, diga no relato — não anuncie conclusão.
