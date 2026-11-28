-- =====================================================================
-- 022_indices_tenancy_e_idempotencia.sql
--
-- Índices que faltavam para multi-tenant em escala e uma trava de banco
-- para a regra "um agendamento concluído = um lançamento financeiro".
--
-- 1) clientes(barbeiro_id, lower(email)) UNIQUE parcial
--    Impede ficha duplicada do mesmo cliente no mesmo tenant. Parcial
--    (email <> '') porque o cadastro do admin aceita cliente sem e-mail.
--    Pré-checagem em produção: 96 clientes, 0 e-mails duplicados.
--
-- 2) lancamentos_financeiros(agendamento_id) UNIQUE parcial
--    Garante no banco que concluir o mesmo agendamento duas vezes não
--    gera duas receitas. Lançamentos manuais têm agendamento_id null e
--    continuam livres (não entram no índice).
--
-- 3) Compostos de leitura: a agenda do painel filtra por barbeiro e
--    ordena por data; a RPC de slots filtra por profissional e dia.
-- =====================================================================

begin;

create unique index if not exists uq_clientes_tenant_email
  on public.clientes (barbeiro_id, lower(email))
  where email <> '';

create unique index if not exists uq_lanc_agendamento
  on public.lancamentos_financeiros (agendamento_id)
  where agendamento_id is not null;

create index if not exists idx_agendamentos_tenant_inicio
  on public.agendamentos (barbeiro_id, inicio_em desc);

create index if not exists idx_agendamentos_prof_inicio
  on public.agendamentos (profissional_id, inicio_em);

create index if not exists idx_clientes_tenant_nome
  on public.clientes (barbeiro_id, nome);

commit;
