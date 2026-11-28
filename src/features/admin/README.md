# Admin — painel da barbearia

Responsabilidade: o painel autenticado da barbearia. Reúne sessão, navegação
lateral, as nove abas operacionais, os modais globais (lançamento financeiro,
categorias, plano, detalhe de agendamento e agendamento manual) e a orquestração
dos dados que essas telas consomem.

`src/components/AdminLayout.tsx` é apenas a fachada usada por `src/App.tsx`; a
implementação mora aqui.

## Mapa das abas

| Aba (`activeTab`) | Arquivo | Conteúdo |
|---|---|---|
| `dashboard` | `tabs/DashboardTab.tsx` | Balanço do período, quebra por barbeiro, gráfico e histórico de transações |
| `agenda` | `tabs/AgendaTab.tsx` | Grade semanal, status de agendamento e criação manual |
| `equipe` | `tabs/EquipeTab.tsx` | Barbeiros que atendem (ativar/desativar, foto) |
| `servicos` | `tabs/ServicosTab.tsx` | Catálogo de serviços e vitrine |
| `produtos` | `tabs/ProdutosTab.tsx` | Cosméticos, estoque e vitrine |
| `planos` | `tabs/PlanosTab.tsx` | Tiers Essential/Premium/Exclusive e assinantes |
| `clientes` | `tabs/ClientesTab.tsx` | Fichas, assinatura VIP, link de pagamento e senha |
| `financeiro` | `tabs/FinanceiroTab.tsx` | Fluxo de caixa, filtros por data/categoria |
| `configuracoes` | `tabs/ConfiguracoesTab.tsx` | Escala por dia/barbeiro e bloqueios de grade |

A aba inicial é `agenda`.

## Camadas

- `AdminLayout.tsx` — shell: estado compartilhado (aba ativa, barbeiro filtrado,
  toasts, modais abertos), efeitos de carga por aba, realtime e polling de
  agendamentos.
- `api.ts` — ponto único de HTTP do painel. Toda chamada passa por `authedFetch`,
  que injeta o JWT do Supabase.
- `hooks/` — um hook por domínio de dados (dashboard, agenda, catálogo, clientes,
  financeiro, configurações). O hook é dono do estado, do fetch e dos handlers de
  escrita; recebe os setters de toast (`setSuccessMsg`, `setErrorMsg`,
  `setSubmitting`) do shell.
- `tabs/` — uma aba por arquivo. Recebe dados e handlers por props e não busca
  nada sozinha.
- `components/` — modais, tabelas e filtros usados por mais de uma aba ou pelo
  shell: `FinanceLaunchModal`, `EditFinanceModal`, `CategoriesModal`,
  `PlanModal`, `MobileNavDrawer`, `DashboardChart`, `DashboardHistoryTable`,
  `AgendaSemanal`, `AgendaDetalheModal`, `ManualBookingModal`, `FiltroBarbeiro`,
  `FiltroFinanceiro`. O `FiltroFinanceiro` é o painel de data/categoria do Fluxo
  de Caixa: fica fechado por padrão, mostra o resumo do que está aplicado no
  botão e escreve nos mesmos states de `useFinanceiroData`.
- `plans.ts` / `format.ts` / `adminTypes.ts` — planos e assinaturas, formatação
  (BRL, dia da semana, WhatsApp) e tipos locais do painel.

## Contratos com a API

Todas as rotas são `/api/admin/*` e exigem `Authorization: Bearer <jwt>`:

- `GET dashboard`, `GET agendamentos`, `GET profissionais`
- `GET/POST/PATCH servicos`, `GET/POST/PATCH produtos`
- `GET/POST/PATCH/DELETE clientes`, `POST clientes/:id/link-pagamento`,
  `POST clientes/:id/redefinir-senha`
- `GET/POST/PATCH/DELETE financeiro`, `GET/POST/PATCH/DELETE categorias-financeiras`
- `GET configuracoes`, `PATCH expedientes/:id`, `POST expedientes/intervalo-padrao`,
  `POST/DELETE bloqueios`

`GET dashboard` aceita `start_date`, `end_date`, `is_today` e `profissional_id`.
`GET agendamentos` e `GET financeiro` aceitam `profissional_id`.

## Como verificar

```powershell
npx tsc --noEmit
npm run build
```

O painel depende das rotas acima no backend; build e typecheck não exercitam a
API nem validam o visual no navegador.

## Limites

- O visual e o comportamento são os do monolito original: a quebra é só de
  arquivos, sem redesenho.
- Autenticação, autorização e valores monetários são decididos no servidor; o
  painel apenas apresenta e envia comandos.
- O modal de lançamento financeiro é renderizado uma única vez, no shell, e
  abre a partir do Header e do botão da aba Financeiro.
