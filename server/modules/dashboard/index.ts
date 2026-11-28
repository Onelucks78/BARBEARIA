import { Router } from 'express';
import { loadDB } from '../../database.ts';
import { DashboardStats } from '../../../src/types.ts';
import { isSupabaseConfigured } from '../../shared/supabase.ts';
import { requireAdmin, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import * as storage from '../../storage.ts';
import { horaDoBucket } from '../../repositories/finance.ts';

// Indicadores financeiros do painel. Faturamento, lucro e contagens são
// calculados aqui, nunca no cliente.
export function createDashboardRouter(): Router {
  const router = Router();

  // 1. Get Dashboard Financial Summary and Charts
  // Query param: period = 'all' | 'last_30_days' | 'this_month' | 'today'
  router.get('/admin/dashboard', requireAdmin, validate(schemas.dashboardQuery, 'query'), async (req: AuthRequest, res) => {
    try {
      const { start_date, end_date, is_today, profissional_id } = req.query as {
        start_date?: string; end_date?: string; is_today?: string; profissional_id?: string;
      };

      if (isSupabaseConfigured() && req.barbeiroId) {
        const stats = await storage.getDashboardStats(
          req.barbeiroId,
          start_date,
          end_date,
          is_today === 'true',
          profissional_id
        );
        if (stats) return res.json(stats);
      }

      // Caminho dev/preview: db.json
      const db = loadDB();

      // Determine date range filters
      let filterStart = start_date ? new Date(start_date as string) : null;
      let filterEnd = end_date ? new Date(end_date as string) : null;

      // Completed cutting schedules
      const completedAgendamentos = db.agendamentos.filter(a => {
        if (a.status !== 'concluido') return false;
        if (filterStart || filterEnd) {
          const apptDate = new Date(a.inicio_em);
          if (filterStart && apptDate < filterStart) return false;
          if (filterEnd && apptDate > filterEnd) return false;
        }
        return true;
      });

      // Other financial launches (entradas / saídas)
      const lancamentosFiltered = db.lancamentos_financeiros.filter(l => {
        if (l.excluido) return false;
        if (filterStart || filterEnd) {
          const lDate = new Date(l.data + 'T12:00:00');
          if (filterStart && lDate < filterStart) return false;
          if (filterEnd && lDate > filterEnd) return false;
        }
        return true;
      });

      // Fonte única (mesma regra do caminho Supabase): tudo que é entrada soma
      // em `faturamento`. Agendamentos concluídos SEM lançamento vinculado
      // (dados antigos do fallback) entram à parte, senão a receita antiga
      // desapareceria; os que já têm lançamento não somam de novo.
      let faturamentoSum = 0;
      let produtosSum = 0;
      let despesasSum = 0;
      let outrasEntradasSum = 0;

      const idsComLancamento = new Set(
        lancamentosFiltered.filter(l => l.agendamento_id).map(l => l.agendamento_id as string)
      );
      const legacyCutsSum = completedAgendamentos
        .filter(a => !idsComLancamento.has(a.id))
        .reduce((sum, a) => sum + a.preco_cobrado, 0);

      lancamentosFiltered.forEach(l => {
        if (l.tipo === 'saida') {
          despesasSum += l.valor;
        } else if (l.tipo === 'entrada') {
          faturamentoSum += l.valor;
          const isProduct = l.produto_id !== null ||
                           l.categoria === 'Produtos' ||
                           l.categoria === 'Venda de Produtos' ||
                           l.categoria === 'Venda de Produto' ||
                           l.categoria.toLowerCase().includes('produto') ||
                           l.descricao.toLowerCase().includes('produto');

          if (isProduct) {
            produtosSum += l.valor;
          } else if (l.categoria === 'Plano') {
            outrasEntradasSum += l.valor;
          }
        }
      });

      const faturamento = faturamentoSum + legacyCutsSum;
      const produtosVendidos = produtosSum;
      const outrasEntradas = outrasEntradasSum;
      const despesas = despesasSum;
      const lucro = faturamento - despesas;

      // Group completed bookings + other input launches by day (or hour if today filter is selected) for charts with advanced details
      const isTodayFilter = req.query.is_today === 'true' || 
                            (start_date && end_date && (start_date as string).split('T')[0] === (end_date as string).split('T')[0]);

      const dailyDetails: Record<string, { cortes: number; produtos: number; outras: number; despesas: number }> = {};
      
      const hourlyKeys = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];
      
      if (isTodayFilter) {
        hourlyKeys.forEach(h => {
          dailyDetails[h] = { cortes: 0, produtos: 0, outras: 0, despesas: 0 };
        });
      }

      const getHourKey = (isoOrTimeText: string) => {
        // Mesmo bucket do caminho Supabase: hora lida da string wall-clock,
        // sem `Date`/fuso do servidor (ver horaDoBucket).
        const hora = horaDoBucket(isoOrTimeText);
        return hora === null ? '12:00' : `${String(hora).padStart(2, '0')}:00`;
      };

      completedAgendamentos.forEach(a => {
        const dateKey = isTodayFilter ? getHourKey(a.inicio_em) : a.inicio_em.split('T')[0];
        if (!dailyDetails[dateKey]) {
          dailyDetails[dateKey] = { cortes: 0, produtos: 0, outras: 0, despesas: 0 };
        }
        dailyDetails[dateKey].cortes += a.preco_cobrado;
      });

      lancamentosFiltered.forEach(l => {
        const dateKey = isTodayFilter ? (l.created_at ? getHourKey(l.created_at) : '12:00') : l.data;
        if (!dailyDetails[dateKey]) {
          dailyDetails[dateKey] = { cortes: 0, produtos: 0, outras: 0, despesas: 0 };
        }
        if (l.tipo === 'saida') {
          dailyDetails[dateKey].despesas += l.valor;
        } else if (l.tipo === 'entrada') {
          if (l.agendamento_id === null) {
            const isProduct = l.produto_id !== null || 
                             l.categoria === 'Produtos' || 
                             l.categoria === 'Venda de Produtos' || 
                             l.categoria === 'Venda de Produto' || 
                             l.categoria.toLowerCase().includes('produto') ||
                             l.descricao.toLowerCase().includes('produto');

            if (isProduct) {
              dailyDetails[dateKey].produtos += l.valor;
            } else {
              dailyDetails[dateKey].cortes += l.valor;
            }
          }
        }
      });

      // Convert daily map to ordered chart data array
      const dailyChartData = Object.keys(dailyDetails)
        .sort()
        .slice(isTodayFilter ? -100 : -20) // Keep all standard hours if today's filter, otherwise last 20 days
        .map(date => {
          const d = dailyDetails[date];
          const totalLucro = (d.cortes + d.produtos) - d.despesas;
          const totalReceitas = d.cortes + d.produtos; // Yellow line = cuts + products
          return {
            data: date,
            total: Number(totalLucro.toFixed(2)),
            receitas: Number(totalReceitas.toFixed(2)),
            despesas: Number(d.despesas.toFixed(2)),
            lucro: Number(totalLucro.toFixed(2))
          };
        });

      // Counts of active agendamentos
      const agendadosCount = db.agendamentos.filter(a => a.status === 'agendado' || a.status === 'confirmado').length;
      const concluidosCount = db.agendamentos.filter(a => a.status === 'concluido').length;

      // Return unified dashboard stats
      const stats: DashboardStats = {
        faturamento,
        outrasEntradas,
        produtosVendidos,
        despesas,
        lucro,
        agendadosCount,
        concluidosCount,
        dailyChartData,
        porProfissional: [], // db.json (dev) não modela múltiplos barbeiros
        history: lancamentosFiltered.sort((a, b) => b.created_at.localeCompare(a.created_at))
      };

      res.json(stats);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao processar dados do dashboard.' });
    }
  });

  return router;
}
