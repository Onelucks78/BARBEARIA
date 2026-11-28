# Funcionalidades de Detalhes Barbearia

Mapa do produto atual, confirmado em `src/App.tsx`, em `server/app.ts` e nos
registros de rota de cada módulo. Comece pela funcionalidade e leia o README
dono. Nome de pasta técnica não é funcionalidade extra.

## Áreas ativas

| Funcionalidade | Entrada frontend | Entrada backend | README dono |
|---|---|---|---|
| Agenda e agendamentos no painel | `src/features/admin/tabs/AgendaTab.tsx` | `server/modules/bookings/admin-routes.ts` | [admin](../../src/features/admin/README.md) · [backend](../../server/README.md) |
| Wizard público de reserva | `src/features/booking/BookingWizard.tsx` | `server/modules/bookings/routes.ts` · `server/services/slots.ts` | [booking](../../src/features/booking/README.md) |
| Landing pública e vitrine | `src/features/visitor/VisitorLayout.tsx` | `server/modules/catalog/routes.ts` | [visitor](../../src/features/visitor/README.md) |
| Catálogo administrativo (serviços e produtos) | `src/features/admin/tabs/ServicosTab.tsx` · `src/features/admin/tabs/ProdutosTab.tsx` | `server/modules/catalog/admin-routes.ts` | [admin](../../src/features/admin/README.md) |
| Clientes no painel | `src/features/admin/tabs/ClientesTab.tsx` | `server/modules/clients/admin-routes.ts` | [admin](../../src/features/admin/README.md) |
| Área do cliente | `src/features/client/UserLayout.tsx` | `server/modules/bookings/routes.ts` · `server/modules/clients/routes.ts` · `server/modules/billing/routes.ts` | [client](../../src/features/client/README.md) |
| Equipe e profissionais | `src/features/admin/tabs/EquipeTab.tsx` | `server/modules/staff/index.ts` | [admin](../../src/features/admin/README.md) |
| Expediente e bloqueios de agenda | `src/features/admin/tabs/ConfiguracoesTab.tsx` | `server/modules/schedule/index.ts` | [admin](../../src/features/admin/README.md) |
| Financeiro e categorias | `src/features/admin/tabs/FinanceiroTab.tsx` | `server/modules/finance/routes.ts` · `server/modules/finance/categorias-routes.ts` | [admin](../../src/features/admin/README.md) |
| Dashboard de indicadores | `src/features/admin/tabs/DashboardTab.tsx` | `server/modules/dashboard/index.ts` | [admin](../../src/features/admin/README.md) |
| Planos, assinatura e Stripe | `src/features/admin/tabs/PlanosTab.tsx` · `src/features/client/tabs/PlanoTab.tsx` · `src/features/visitor/sections/PlanosSection.tsx` | `server/modules/billing/routes.ts` · `server/modules/billing/webhook-routes.ts` · `server/modules/billing/subscription-state.ts` | [admin](../../src/features/admin/README.md) · [client](../../src/features/client/README.md) · [visitor](../../src/features/visitor/README.md) |
| Autenticação (Google, telefone e e-mail) | `src/features/auth/AuthModal.tsx` · `src/features/auth/ClientAuthModal.tsx` | `server/modules/clients/routes.ts` (`/auth/*`) · `server/shared/auth.ts` · `server/shared/cliente-auth.ts` | [auth](../../src/features/auth/README.md) |

O painel e a área do cliente são uma tela cada, com abas; as linhas acima separam
essas abas por responsabilidade, não por rota pública. Autenticação e valores
são decididos no servidor mesmo quando a entrada é pública.

## O que liga as áreas

| Relação | Onde entender o contrato |
|---|---|
| O catálogo alimenta a landing, o wizard e as abas do painel | [backend](../../server/README.md) · [visitor](../../src/features/visitor/README.md) |
| A reserva é validada no servidor contra agenda, expediente e bloqueios | [backend](../../server/README.md) · [booking](../../src/features/booking/README.md) |
| A assinatura VIP altera elegibilidade e preço dos serviços | [backend](../../server/README.md) |
| Dashboard e financeiro leem os mesmos lançamentos e categorias | [repositórios](../../server/repositories/README.md) |
| A área do cliente combina agendamentos, perfil e assinatura | [client](../../src/features/client/README.md) |

## Responsabilidades compartilhadas

- [Backend](../../server/README.md): `server/shared/` (auth, schemas, validação,
  Supabase, Stripe) e a montagem de todos os routers em `server/app.ts`.
- [Repositórios](../../server/repositories/README.md): acesso a dados, com
  Supabase ou fallback `db.json`, e as regras de dependência entre camadas.
- `server/services/`: cálculo de horários livres
  (`server/services/slots.ts`) e regras de plano (`server/services/plans.ts`),
  consumidos por reserva, painel e área do cliente.
- `server/data/`: `json-store`, helpers de tempo, cliente Supabase e seed.
- `src/lib/`: sessão e cliente Supabase usados por todas as features.

## Como manter

Ao criar ou mover uma funcionalidade, atualize a linha correspondente e os links.
Regra e detalhe ficam no README dono; resultado de execução fica no chat. A
orientação para agentes está em [AGENTS.md](../../AGENTS.md); o hub documental em
[docs/INDEX.md](../INDEX.md).
