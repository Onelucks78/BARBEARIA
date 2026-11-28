# Repositórios de dados (`server/repositories`)

Camada de acesso a dados do backend. Cada arquivo cobre um domínio e fala com o
Supabase (service role) ou, quando o Supabase não está configurado, com o
`db.json` local.

## Responsabilidade por arquivo

| Arquivo | Responsabilidade |
|---|---|
| `bookings.ts` | Agendamentos: criação/reserva, mudança de status, exclusão, listagem do cliente, listagem admin e purge dos antigos. |
| `catalog.ts` | Serviços e produtos: listagem pública (ativos) e CRUD do admin. |
| `clients.ts` | Clientes: perfil do cliente logado, CRUD do admin e preservação do bloco `subscription` das observações. |
| `staff.ts` | Barbearia por slug e equipe de profissionais. |
| `schedule.ts` | Expediente semanal, bloqueios de agenda e configuração da barbearia. |
| `finance.ts` | Lançamentos do fluxo de caixa, categorias financeiras e estatísticas do dashboard. |

## Compartilhado

- `server/data/json-store.ts` — `DBState`, `loadDB`, `saveDB` (fallback `db.json`).
- `server/data/seed/**` — dados iniciais usados quando o `db.json` ainda não existe.
- `server/data/time.ts` — conversão de horários, sobreposição e data local do servidor.
- `server/data/client.ts` — cliente Supabase (`sb`) e resolução de slug para `barbeiro_id`.
- `server/services/slots.ts` — cálculo de horários livres e ponte para a RPC `get_available_slots`.
- `server/services/plans.ts` — regras de plano/VIP e elegibilidade de serviço.

Dependência permitida: `repositories` pode importar `data` e `services`; `services`
pode importar `data`; `data` não importa de `repositories` nem de `services`.

## Contrato

- `server/storage.ts` e `server/database.ts` são barrels de compatibilidade e
  reexportam exatamente os nomes anteriores.
- Regras sensíveis (reserva, preço, disponibilidade, plano VIP) são decididas no
  servidor; os repositórios só persistem e leem.
- Funções que dependem de Supabase lançam erro quando ele não está configurado,
  como antes.

## Como verificar

```powershell
npx tsc --noEmit
npm run build
```

Ambos devem sair com código 0. Testes pontuais de storage ficam em
`scripts/test-admin-profissionais.ts`, `scripts/test-foto-profissional.ts` e
`scripts/debug-api.ts`, que importam `server/storage.ts` (o barrel).
