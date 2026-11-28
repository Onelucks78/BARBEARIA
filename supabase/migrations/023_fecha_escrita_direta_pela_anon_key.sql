-- =====================================================================
-- 023_fecha_escrita_direta_pela_anon_key.sql
--
-- Problema: a anon key do Supabase é pública (vai no bundle do navegador).
-- Com as policies abaixo, qualquer um podia escrever direto no PostgREST,
-- sem passar pelo Express:
--
--   clientes_self_update    -> o cliente dava UPDATE na própria linha e
--                              escrevia observacoes.subscription, se
--                              auto-concedendo VIP. Toda a proteção de
--                              server/repositories/clients.ts era
--                              contornável fora do servidor.
--   clientes_anon_insert    -> criava ficha de cliente sem sanitização.
--   agendamentos_anon_insert (e a variante "cliente") -> criava reserva
--                              sem passar pela revalidação de expediente,
--                              bloqueio, almoço e combo do servidor.
--
-- O app não usa escrita direta: o front só usa o cliente Supabase para
-- Auth (verificado: nenhum `.from(...)` de dados em src/). Toda escrita
-- acontece no Express, com service role, depois de auth + validação.
-- Logo estas policies não têm consumidor e só ampliam a superfície.
--
-- Mantidas intactas: SELECT público de catálogo, SELECT do próprio
-- cliente/barbeiro, e todas as policies de admin por barbeiro_id.
-- =====================================================================

begin;

drop policy if exists clientes_self_update      on public.clientes;
drop policy if exists clientes_anon_insert      on public.clientes;
drop policy if exists agendamentos_anon_insert  on public.agendamentos;
drop policy if exists agendamentos_cliente_insert on public.agendamentos;

commit;
