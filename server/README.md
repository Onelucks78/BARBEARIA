# Backend

## Responsabilidade

Express + TypeScript que serve a API da barbearia e o site. Autoridade de
autenticação, dinheiro e reserva fica aqui: o cliente apresenta, o servidor
decide. Dados vêm do Supabase quando configurado; sem Supabase, cai em `db.json`
(apenas dev/preview).

`server.ts` é o entrypoint: carrega `.env.local`, exporta `createApp` e escuta a
porta quando executado direto. Nenhuma rota é registrada nele.

## Como rodar e verificar

```powershell
npm run dev        # tsx server.ts
npm run build      # vite build + esbuild dist/server.cjs
npm start          # node dist/server.cjs
npm run build:api  # gera api/_app.mjs (bundle serverless da Vercel)
npx tsc --noEmit   # typecheck
```

`api/_app.mjs` é artefato de build, gerado por `npm run build:api`. Nunca editar.

## Mapa

| Caminho | Responsabilidade |
|---|---|
| `server/app.ts` | `createApp()`: trust proxy, headers, body parsers (raw do webhook antes do JSON), `attachUser`, `/api/health` e montagem dos routers |
| `server/frontend.ts` | Vite em middleware (dev) ou `dist/` com fallback SPA (produção); não monta na Vercel |
| `server/shared/auth.ts` | `attachUser`, `requireAuth`, `requireAdmin`, `AuthRequest` |
| `server/shared/validation.ts` | `validate(schema, source)` |
| `server/shared/schemas.ts` | schemas Zod de entrada |
| `server/shared/supabase.ts` | clientes Supabase (service/anon) e flag de offline |
| `server/shared/stripe-client.ts` | SDK da Stripe, planos, checkout, portal, assinatura |
| `server/shared/cliente-auth.ts` | criação e troca de senha do login por telefone |

`server/supabase.ts` reexporta `shared/supabase.ts` para consumidores fora de
`shared/` (`storage.ts` e scripts).

## Módulos HTTP

Todos são montados em `app.use('/api', ...)`, na ordem de `server/app.ts`.

| Módulo | Rotas |
|---|---|
| `modules/billing` | `POST /stripe/webhook`, `GET /stripe/plans`, `POST /stripe/create-checkout-session`, `GET /stripe/portal`, `POST /stripe/cancel-subscription`, `GET /stripe/subscription` |
| `modules/catalog` | `GET /servicos`, `GET /profissionais`, `GET /produtos`, `GET /public-info`; `GET/POST /admin/servicos`, `PATCH /admin/servicos/:id`, `GET/POST /admin/produtos`, `PATCH /admin/produtos/:id` |
| `modules/bookings` | `GET /horarios-livres`, `GET /agendamentos/cliente`, `POST /agendamentos`, `POST /agendamentos/:id/cancelar`; `GET /admin/agendamentos`, `PATCH/DELETE /admin/agendamentos/:id` |
| `modules/clients` | `GET/POST /cliente/perfil`, `POST /auth/login`, `POST /auth/cadastro-telefone`; `GET/POST /admin/clientes`, `PATCH/DELETE /admin/clientes/:id`, `POST /admin/clientes/:id/redefinir-senha`, `POST /admin/clientes/:id/link-pagamento` |
| `modules/finance` | `GET/POST /admin/financeiro`, `PATCH/DELETE /admin/financeiro/:id`; `GET/POST /admin/categorias-financeiras`, `PATCH/DELETE /admin/categorias-financeiras/:id` |
| `modules/staff` | `GET/POST /admin/profissionais`, `PATCH /admin/profissionais/:id`, `POST /admin/upload-imagem` |
| `modules/schedule` | `GET /admin/configuracoes`, `POST /admin/expedientes/intervalo-padrao`, `PATCH /admin/expedientes/:id`, `POST /admin/bloqueios`, `DELETE /admin/bloqueios/:id` |
| `modules/dashboard` | `GET /admin/dashboard` |

Cada módulo expõe `create<Nome>Router()` no `index.ts`; `routes.ts` e
`admin-routes.ts` registram os handlers.

## Autoridades

- **Auth.** `attachUser` valida o JWT do Supabase e preenche `req.userId`,
  `req.userEmail`, `req.isAdmin`, `req.barbeiroId`. `requireAuth` exige login,
  `requireAdmin` exige admin com barbearia. Cliente só lê/edita o próprio perfil e
  só cancela os próprios agendamentos — a identidade vem do JWT, não da query ou
  do corpo.
- **Dinheiro.** Preço cobrado, faturamento, lucro, baixa de estoque e status de
  assinatura são calculados e gravados no servidor. O webhook da Stripe é
  idempotente (`stripe_webhook_events`) e grava o plano em
  `clientes.observacoes.subscription`; `GET /stripe/subscription` reconcilia com
  a Stripe quando o webhook atrasa.
- **Reserva.** `GET /horarios-livres` e `POST /agendamentos` validam
  disponibilidade no servidor (EXCLUDE constraint/trigger no Supabase;
  `db.json` no fallback local). O agendamento cancelado é atualizado no servidor,
  que também remove o lançamento financeiro vinculado.

## Limites

- Sem `SUPABASE_URL`/`SUPABASE_ANON_KEY`, `isSupabaseConfigured()` é falso e as
  rotas caem no `db.json` — modo dev/preview, não produção.
- O webhook exige `STRIPE_WEBHOOK_SECRET`; o body chega raw e só ele é lido cru.
- Comportamento não coberto por teste automatizado neste diretório: os scripts
  de verificação vivem em `scripts/` (E2E manual contra o servidor rodando).
