import { describe, it, expect, vi, beforeEach } from 'vitest';

// Prova a fonte única do Balanço: `getDashboardStats` soma os LANÇAMENTOS e não
// soma de novo o `preco_cobrado` do agendamento concluído (que agora também vira
// lançamento, via trigger).
const { dados } = vi.hoisted(() => ({
  dados: {
    agendamentos: [] as any[],
    lancamentos_financeiros: [] as any[],
    profissionais: [] as any[]
  }
}));

vi.mock('../supabase.ts', () => {
  const cliente = {
    from(tabela: string) {
      const filtros: [string, any][] = [];
      let contagem = false;
      const b: any = {
        select: (_cols?: string, opts?: any) => {
          if (opts?.head) contagem = true;
          return b;
        },
        eq: (col: string, val: any) => { filtros.push([col, val]); return b; },
        in: () => b,
        gte: () => b,
        lte: () => b,
        lt: () => b,
        is: () => b,
        order: () => b,
        limit: () => b,
        then: (resolve: any) => {
          let linhas = [...((dados as any)[tabela] ?? [])];
          // O mock só aplica o filtro de soft delete, que é o que importa aqui.
          for (const [col, val] of filtros) {
            if (col === 'excluido') linhas = linhas.filter(l => (l.excluido ?? false) === val);
          }
          resolve(contagem ? { data: null, error: null, count: linhas.length } : { data: linhas, error: null });
        }
      };
      return b;
    }
  };
  return { isSupabaseConfigured: () => true, anonClient: () => cliente, serviceClient: () => cliente };
});

const { getDashboardStats } = await import('./finance.ts');

const PERIODO_START = '2026-11-27';
const PERIODO_END = '2026-11-27T23:59:59.999Z';

beforeEach(() => {
  // Agendamento concluído do dia: NÃO pode entrar na soma (o lançamento abaixo já o representa).
  dados.agendamentos = [{
    id: 'ag-1', barbeiro_id: 'b-1', profissional_id: 'p-1',
    inicio_em: '2026-11-27T10:00:00', status: 'concluido', preco_cobrado: 100
  }];
  dados.lancamentos_financeiros = [
    {
      id: 'lf-servico', tipo: 'entrada', valor: 100, categoria: 'Serviço',
      descricao: 'Serviço: Corte Premium', agendamento_id: 'ag-1', produto_id: null,
      profissional_id: 'p-1', data: '2026-11-27', created_at: '2026-11-27T13:00:00Z', excluido: false
    },
    {
      id: 'lf-plano', tipo: 'entrada', valor: 50, categoria: 'Plano',
      descricao: 'Assinatura Stripe (premium)', agendamento_id: null, produto_id: null,
      profissional_id: 'p-1', data: '2026-11-27', created_at: '2026-11-27T14:00:00Z', excluido: false
    },
    {
      id: 'lf-saida', tipo: 'saida', valor: 30, categoria: 'Insumos',
      descricao: 'Lâminas', agendamento_id: null, produto_id: null,
      profissional_id: null, data: '2026-11-27', created_at: '2026-11-27T15:00:00Z', excluido: false
    }
  ];
  dados.profissionais = [{ id: 'p-1', nome: 'Emerson' }];
});

describe('getDashboardStats — fonte única (lançamentos)', () => {
  it('faturamento = 150 (Serviço 100 + Plano 50), outrasEntradas = 50, despesas = 30, lucro = 120', async () => {
    const stats = await getDashboardStats('b-1', PERIODO_START, PERIODO_END, false);

    expect(stats).not.toBeNull();
    expect(stats!.faturamento).toBe(150);
    expect(stats!.outrasEntradas).toBe(50);
    expect(stats!.despesas).toBe(30);
    expect(stats!.lucro).toBe(120);
    expect(stats!.produtosVendidos).toBe(0);
  });

  it('não soma o agendamento concluído de novo (100 apareceria como 250)', async () => {
    const stats = await getDashboardStats('b-1', PERIODO_START, PERIODO_END, false);
    expect(stats!.faturamento).not.toBe(250);
  });

  it('o gráfico fecha com o card no mesmo dia', async () => {
    const stats = await getDashboardStats('b-1', PERIODO_START, PERIODO_END, false);
    const dia = stats!.dailyChartData.find(d => d.data === '2026-11-27');
    expect(dia).toEqual({
      data: '2026-11-27',
      total: 120,
      receitas: 150,
      despesas: 30,
      lucro: 120
    });
  });

  it('lançamento com excluido = true fica fora de toda soma', async () => {
    dados.lancamentos_financeiros.push({
      id: 'lf-excluido', tipo: 'entrada', valor: 999, categoria: 'Serviços',
      descricao: 'Lançamento apagado', agendamento_id: null, produto_id: null,
      profissional_id: null, data: '2026-11-27', created_at: '2026-11-27T16:00:00Z', excluido: true
    });

    const stats = await getDashboardStats('b-1', PERIODO_START, PERIODO_END, false);
    expect(stats!.faturamento).toBe(150);
    expect(stats!.lucro).toBe(120);
  });
});
