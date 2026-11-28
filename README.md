# Detalhes Barbearia

Sistema de gestão e agendamento para uma barbearia. Reúne site público com
catálogo e reserva online, painel administrativo da barbearia, área do cliente e
assinatura mensal (VIP) via Stripe.

Dois públicos: o visitante e o cliente, que consultam a barbearia, agendam e
acompanham seus atendimentos; e a barbearia, que opera agenda, equipe, catálogo,
caixa e planos.

Stack: React 19 + Vite 6 + Tailwind CSS 4 no frontend; Express 4 em TypeScript no
backend; Supabase (PostgreSQL + Auth) como banco e autenticação; Stripe para
assinatura. Projeto inteiro em TypeScript.

O padrão de implementação, documentação e modularização está em
[AGENTS.md](AGENTS.md). O mapa de funcionalidades está em
[docs/modules/INDEX.md](docs/modules/INDEX.md); o hub documental em
[docs/INDEX.md](docs/INDEX.md).

## Organização

```text
server.ts                      entrypoint do backend
server/app.ts                  createApp(): middlewares, /api/health e routers
server/frontend.ts             Vite em dev; dist/ com fallback SPA em produção
server/modules/<dominio>/       rotas HTTP por domínio
server/repositories/           acesso a dados (Supabase ou db.json)
server/services/               regra compartilhada: slots e planos
server/data/                   infraestrutura: json-store, tempo, cliente, seed
server/shared/                 auth, schemas, validação, Supabase, Stripe
supabase/migrations/           migrations SQL (19 arquivos)
scripts/                       migrations e verificações manuais
src/App.tsx                    escolhe o layout pela sessão
src/features/<dominio>/        UI: admin, visitor, booking, client, auth
src/components/                fachadas de compatibilidade e componentes compartilhados
components/ui/                 componentes base (Button, Input, Select) via alias @/
src/lib/                       sessão e cliente Supabase
```

Os nomes acima são fronteiras, não a lista completa de pastas.

## Mapa de entradas

| Fluxo | Caminho |
|---|---|
| Bootstrap do frontend | `src/main.tsx` → `src/App.tsx` |
| Painel da barbearia | `src/App.tsx` → `src/components/AdminLayout.tsx` → `src/features/admin/AdminLayout.tsx` |
| Área do cliente | `src/App.tsx` → `src/components/UserLayout.tsx` → `src/features/client/UserLayout.tsx` |
| Landing pública | `src/App.tsx` → `src/components/VisitorLayout.tsx` → `src/features/visitor/VisitorLayout.tsx` |
| Bootstrap do backend | `server.ts` → `server/app.ts` → `server/modules/*` |
| SPA em produção | `server/frontend.ts` serve `dist/` com fallback para `index.html` |
| Vercel serverless | `api/index.ts` → `api/_app.mjs` (gerado por `npm run build:api`) |

`App` decide a tela pela sessão Supabase: `isAdmin` abre o painel, cliente
logado abre a área do cliente, sem sessão abre a landing. Os arquivos em
`src/components/` são fachadas; a implementação mora em `src/features/`.

## Como rodar

1. `npm install`
2. Copie `.env.example` para `.env.local` e preencha Supabase (`SUPABASE_URL`,
   `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) e Stripe
   (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*`).
3. `npm run dev` — sobe em `http://localhost:3000` (ou na porta de `PORT`).

Sem `SUPABASE_URL` e `SUPABASE_ANON_KEY`, o servidor local cai no `db.json`.
Para produção local: `npm run build` e `npm start`. O deploy da Vercel usa
`npm run build:api`.

## Como verificar

```powershell
npx tsc --noEmit   # typecheck
npm test           # vitest
npm run build      # vite build + dist/server.cjs
npm run db:verify  # confere o schema
```

`npm run db:push` aplica as migrations. `tsc` e `build` não exercitam a API, a
Stripe nem o visual.

## Limites conhecidos

- Não há teste de navegador. Layout, responsividade e comportamento não são
  validados por typecheck nem por build.
- A suíte automatizada cobre apenas `lib/telefone.test.ts`; os fluxos de agenda,
  reserva, pagamento e admin são verificados por scripts manuais em `scripts/`.
- O frontend gera um bundle único acima de 500 kB, sem code splitting.
- `api/_app.mjs` é artefato gerado por `npm run build:api`. Editá-lo não altera o
  produto: a fonte é `server.ts` e `server/`.
- Fora do Supabase, `db.json` é fallback offline de desenvolvimento/preview, não
  fonte de verdade em produção.
- Sem `STRIPE_WEBHOOK_SECRET`, o webhook não processa a assinatura; o status VIP
  depende dele e da reconciliação em `GET /api/stripe/subscription`.
