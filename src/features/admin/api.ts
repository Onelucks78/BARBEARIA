// Ponto único das chamadas HTTP do painel admin.
// Toda requisição passa por authedFetch (JWT do Supabase injetado no header).

import { authedFetch, type FetchOptions } from '../../lib/supabase.ts';
import { getLocalDateString } from '../../lib/data-local.ts';
import type { DashboardPeriod } from './adminTypes.ts';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * UUID de barbeiro: o único valor que Agenda e Balanço aceitam em
 * `profissional_id`. `'casa'` só existe no Financeiro e um valor inválido faz o
 * Postgres recusar a consulta. A validação fica aqui, na borda HTTP, para que
 * um estado de aba vazado nunca chegue à URL.
 */
export const ehProfissionalId = (valor: string): boolean => UUID_RE.test(valor);

function dashboardUrl(period: DashboardPeriod, profissionalId: string): string {
  let url = '/api/admin/dashboard';
  if (period === 'today') {
    const todayStr = getLocalDateString();
    url += `?start_date=${todayStr}&end_date=${todayStr}T23:59:59.999Z&is_today=true`;
  } else if (period === '30') {
    const start = new Date();
    start.setDate(start.getDate() - 30);
    url += `?start_date=${getLocalDateString(start)}&end_date=${getLocalDateString()}T23:59:59.999Z`;
  } else if (period === '7') {
    const start = new Date();
    start.setDate(start.getDate() - 7);
    url += `?start_date=${getLocalDateString(start)}&end_date=${getLocalDateString()}T23:59:59.999Z`;
  }

  if (ehProfissionalId(profissionalId)) {
    url += (url.includes('?') ? '&' : '?') + `profissional_id=${profissionalId}`;
  }

  return url;
}

export const adminApi = {
  dashboard: (period: DashboardPeriod, profissionalId: string): Promise<Response> =>
    authedFetch(dashboardUrl(period, profissionalId)),

  agendamentos: (profissionalId: string): Promise<Response> =>
    authedFetch(ehProfissionalId(profissionalId) ? `/api/admin/agendamentos?profissional_id=${profissionalId}` : '/api/admin/agendamentos'),

  profissionais: (): Promise<Response> => authedFetch('/api/admin/profissionais'),

  servicos: (): Promise<Response> => authedFetch('/api/admin/servicos'),

  produtos: (): Promise<Response> => authedFetch('/api/admin/produtos'),

  clientes: (): Promise<Response> => authedFetch('/api/admin/clientes'),

  financeiro: (profissionalId: string): Promise<Response> => {
    // 'casa' (lançamentos sem barbeiro) só é válido nesta rota.
    const filtro = profissionalId === 'casa' || ehProfissionalId(profissionalId) ? profissionalId : '';
    return authedFetch(filtro ? `/api/admin/financeiro?profissional_id=${filtro}` : '/api/admin/financeiro');
  },

  categorias: (): Promise<Response> => authedFetch('/api/admin/categorias-financeiras'),

  configuracoes: (): Promise<Response> => authedFetch('/api/admin/configuracoes'),

  // Mutações e rotas com id continuam montando o path no chamador.
  request: (path: string, options: FetchOptions = {}): Promise<Response> => authedFetch(path, options)
};
