# Client — área do cliente

Responsabilidade: o painel autenticado do cliente. Reúne a navegação (header
mobile, drawer e sidebar desktop), as cinco abas do painel e o estado de
assinatura, agendamentos e dados pessoais que elas consomem.

`src/components/UserLayout.tsx` é apenas a fachada usada por `src/App.tsx`; a
implementação mora aqui.

## Entradas

`UserLayout` recebe `loggedClient` (com `observacoes`, onde vive o pacote da
assinatura), `onLogout`, `onProfileUpdate`, `services` e `products`.

## Mapa das abas

| Aba (`activeTab`) | Arquivo | Conteúdo |
|---|---|---|
| `painel` | `tabs/PainelTab.tsx` | Boas-vindas, status do plano, próximo atendimento (futuro e ativo, o mais próximo), vitrine e planos com assinatura direta |
| `assinatura` | `tabs/PlanoTab.tsx` | Detalhe do plano ativo, portal Stripe, cancelamento e upgrade/troca |
| `agendar` | `tabs/AgendarTab.tsx` | `BookingWizard` embutido |
| `agendamentos` | `tabs/AgendamentosTab.tsx` | Histórico e cancelamento de reservas |
| `perfil` | `tabs/PerfilTab.tsx` | Nome e WhatsApp |

A aba inicial é `painel`.

## Camadas

- `UserLayout.tsx` — shell: aba ativa, navegação mobile, `activeProducts` e
  composição dos avisos de cobrança.
- `components/ClientHeader.tsx` — header mobile com avatar e menu.
- `components/MobileNavDrawer.tsx` + `ClientTab` — drawer lateral mobile.
- `components/ClientSidebar.tsx` — sidebar desktop com widget do plano.
- `components/BillingAlerts.tsx` — avisos de checkout/cancelamento usados nas
  duas visões da aba "Meu Plano".
- `hooks/useClientSubscription.ts` — lê a assinatura de `observacoes`, calcula o
  progresso do ciclo, faz refresh em `GET /api/stripe/subscription` e expõe
  checkout, portal e cancelamento.
- `hooks/useClientBookings.ts` — lista e cancela agendamentos.
- `hooks/useClientProfileForm.ts` — formulário de perfil.
- `lib/planos.ts` — tiers `PLANOS`, preço/descrição/benefícios e formatação.
- `lib/agora.ts` — instante local atual como chave comparável com `inicio_em`
  (wall-clock), para não aplicar UTC-3 na exibição nem na ordenação.
- Formatação de data/hora das reservas vem de `src/lib/data-local.ts`; o
  `inicio_em` é wall-clock e não passa por `new Date(...)`.

## Fluxo

1. O hook de assinatura interpreta `loggedClient.observacoes`; se começar com
   `{`, lê `subscription`.
2. `GET /api/stripe/subscription` roda ao voltar do checkout
   (`?session_id=...`), ao abrir a aba `assinatura` e a cada 120 s.
3. Assinar/migrar chama `POST /api/stripe/create-checkout-session` e redireciona
   para a URL retornada; `409 already_subscribed` mostra o atalho do portal.
4. Portal em `GET /api/stripe/portal`; cancelamento em
   `POST /api/stripe/cancel-subscription` (mantém o acesso até o fim do período
   já pago).
5. Reservas em `GET /api/agendamentos/cliente` e
   `POST /api/agendamentos/:id/cancelar`; perfil em `POST /api/cliente/perfil`.

## Como verificar

```powershell
npx tsc --noEmit
npm run build
```

O painel depende das rotas acima e de uma sessão Supabase válida; build e
typecheck não exercitam a Stripe nem validam o visual no navegador.

## Limites

- O markup, as classes e as animações são os mesmos do painel original.
- Cobrança, status VIP e cancelamento são decididos no servidor; o painel
  apresenta o estado e envia comandos.
- `activeProducts` chega por props do `App`; a feature não busca catálogo.
