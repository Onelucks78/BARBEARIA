-- =====================================================================
-- 020_agendamentos_servico_id_text.sql
--
-- `agendamentos.servico_id` passou a guardar um CSV de UUIDs
-- ("uuid1,uuid2") quando o combo de serviços entrou na UI e na RPC
-- get_available_slots (p_servico_ids text). A coluna continuou `uuid`
-- com FK para servicos, então qualquer agendamento com 2+ serviços
-- falhava no insert com 22P02 (invalid input syntax for type uuid).
--
-- Impacto nos dados: nenhum. Todos os registros existentes têm um único
-- UUID válido; só o tipo da coluna muda (uuid -> text via cast).
--
-- Troca de FK por CSV é o preço de manter combo numa coluna só. A
-- integridade passa a ser validada no servidor (repositories/bookings.ts
-- confere existência e `ativo` de cada id antes de gravar).
-- =====================================================================

begin;

drop index if exists public.agendamentos_servico_id_idx;

alter table public.agendamentos
  drop constraint if exists agendamentos_servico_id_fkey;

alter table public.agendamentos
  alter column servico_id type text using servico_id::text;

comment on column public.agendamentos.servico_id is
  'UUID de um serviço ou CSV de UUIDs ("uuid1,uuid2") para combo. Validado no servidor contra public.servicos (existência + ativo).';

commit;
