// server/storage.ts
// Barrel de compatibilidade da camada de acesso a dados.
// As implementações vivem em server/repositories/** (Supabase + fallback JSON)
// e server/services/** (slots, planos). Este arquivo mantém os mesmos nomes
// exportados para server.ts e server/modules/** não precisarem mudar.
//
// Toda escrita em Supabase é via service role (após o middleware auth
// ter validado o JWT). Toda leitura pública usa anon key (deixa RLS valer).

export { getTodayLocalDateString } from './data/time.ts';

export { getAvailableSlots } from './services/slots.ts';

export {
  isClientVip,
  getClientPlan,
  getPlanCategorias,
  getServiceCategorias,
  isServiceEligibleForPlan
} from './services/plans.ts';

export type { CreateBookingInput } from './repositories/bookings.ts';
export {
  createBooking,
  updateBookingStatus,
  deleteAgendamento,
  listClientBookings,
  listAgendamentosAdmin,
  purgeOldAgendamentos
} from './repositories/bookings.ts';

export {
  listActiveServicos,
  listActiveProdutos,
  listAllServicosAdmin,
  createServico,
  updateServico,
  listAllProdutosAdmin,
  createProduto,
  updateProduto
} from './repositories/catalog.ts';

export type { ClientProfile } from './repositories/clients.ts';
export {
  getClientProfile,
  upsertClientProfile,
  listClientesAdmin,
  createCliente,
  updateCliente,
  deleteCliente
} from './repositories/clients.ts';

export {
  getBarbeiroBySlug,
  listProfissionais,
  createProfissional,
  updateProfissional
} from './repositories/staff.ts';

export {
  listConfiguracoes,
  updateExpediente,
  applyDefaultInterval,
  createBloqueio,
  deleteBloqueio
} from './repositories/schedule.ts';

export {
  listLancamentos,
  createLancamento,
  excluirLancamento,
  patchLancamento,
  getDashboardStats,
  listCategoriasFinanceiras,
  createCategoriaFinanceira,
  updateCategoriaFinanceira,
  deleteCategoriaFinanceira
} from './repositories/finance.ts';
